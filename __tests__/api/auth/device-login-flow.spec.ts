// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { API, envelope, errorEnvelope, scriptedFetch } from '@tests/helpers/fake-api'
import { describe, expect, it, vi } from 'vitest'
import { DeviceLoginFlow } from '@/api/auth/device-login-flow'
import { LOGIN_MESSAGES } from '@/api/constants'
import { ApiError, NETWORK_ERROR_MESSAGE, NetworkError } from '@/api/errors'
import type { IDeviceLoginOptions } from '@/api/types'

const START = 1_800_000_000_000
const user = { id: 'user-1', email: 'user@test.dev', organizationId: 'org-1' }

const created = (overrides: Record<string, unknown> = {}) =>
  envelope(
    {
      sessionId: 's-1',
      userCode: 'ABCD-1234',
      verificationUrl: 'https://app.test/plugin/authorize?code=ABCD-1234',
      expiresAt: new Date(START + 10 * 60 * 1000).toISOString(),
      pollInterval: 2,
      ...overrides,
    },
    201,
  )

const poll =
  (status: string, extra: Record<string, unknown> = {}) =>
  () =>
    envelope({ status, ...extra })

function setup(routes: Parameters<typeof scriptedFetch>[0], extra: Partial<IDeviceLoginOptions> = {}) {
  const http = scriptedFetch(routes)
  let clock = START
  const progress: string[] = []
  const openUrl = vi.fn()
  const options: IDeviceLoginOptions = {
    baseUrl: API,
    fetch: http.fetch,
    now: () => clock,
    sleep: async (ms) => {
      clock += ms
    },
    openUrl,
    onProgress: (message) => progress.push(message),
    ...extra,
  }
  return { run: () => new DeviceLoginFlow(options).run(), http, progress, openUrl }
}

describe('device-flow sign in', () => {
  it('creates the session without body or content-type, opens the browser and returns the tokens once authorized', async () => {
    const { run, http, openUrl, progress } = setup({
      'POST /plugin/auth/sessions': () => created(),
      'GET /plugin/auth/sessions/s-1': [
        poll('pending'),
        poll('authorized', { accessToken: 'access-1', refreshToken: 'refresh-1', user }),
      ],
    })

    const result = await run()

    expect(result).toEqual({
      status: 'authorized',
      session: { accessToken: 'access-1', refreshToken: 'refresh-1', user },
    })
    expect(http.calls[0].body).toBeUndefined()
    expect(http.calls[0].headers['Content-Type']).toBeUndefined()
    expect(openUrl).toHaveBeenCalledWith('https://app.test/plugin/authorize?code=ABCD-1234')
    expect(progress).toEqual([LOGIN_MESSAGES.opening, LOGIN_MESSAGES.waiting])
    expect(http.count('GET /plugin/auth/sessions/s-1')).toBe(2)
  })

  it('treats consumed as "sign in again", not as an error', async () => {
    const { run } = setup({
      'POST /plugin/auth/sessions': () => created(),
      'GET /plugin/auth/sessions/s-1': poll('consumed'),
    })

    await expect(run()).resolves.toEqual({ status: 'consumed', message: LOGIN_MESSAGES.consumed })
  })

  it('stops when the server says expired', async () => {
    const { run } = setup({
      'POST /plugin/auth/sessions': () => created(),
      'GET /plugin/auth/sessions/s-1': poll('expired'),
    })

    await expect(run()).resolves.toEqual({ status: 'expired', message: LOGIN_MESSAGES.expired })
  })

  it('stops at expiresAt even if the server keeps answering pending', async () => {
    const { run, http } = setup({
      'POST /plugin/auth/sessions': () => created({ expiresAt: new Date(START + 10_000).toISOString() }),
      'GET /plugin/auth/sessions/s-1': poll('pending'),
    })

    await expect(run()).resolves.toMatchObject({ status: 'expired' })
    expect(http.count('GET /plugin/auth/sessions/s-1')).toBe(5)
  })

  it('keeps waiting through network errors and 5xx, and says so', async () => {
    const { run, progress } = setup({
      'POST /plugin/auth/sessions': () => created(),
      'GET /plugin/auth/sessions/s-1': [
        () => Promise.reject(new TypeError('offline')),
        () => errorEnvelope(503, 'UNAVAILABLE', 'down'),
        poll('authorized', { accessToken: 'a', refreshToken: 'r', user }),
      ],
    })

    await expect(run()).resolves.toMatchObject({ status: 'authorized' })
    expect(progress).toEqual([
      LOGIN_MESSAGES.opening,
      LOGIN_MESSAGES.waiting,
      LOGIN_MESSAGES.reconnecting,
      LOGIN_MESSAGES.waiting,
    ])
  })

  it('stops quietly when cancelled by a newer sign in', async () => {
    let cancelled = false
    const { run, http } = setup(
      {
        'POST /plugin/auth/sessions': () => created(),
        'GET /plugin/auth/sessions/s-1': () => {
          cancelled = true
          return envelope({ status: 'pending' })
        },
      },
      { isCancelled: () => cancelled },
    )

    await expect(run()).resolves.toEqual({ status: 'cancelled' })
    expect(http.count('GET /plugin/auth/sessions/s-1')).toBe(1)
  })

  it('reports an unreachable server with a readable message', async () => {
    const { run } = setup({ 'POST /plugin/auth/sessions': () => Promise.reject(new TypeError('offline')) })

    const error: any = await run().catch((e: any) => e)

    expect(error).toBeInstanceOf(NetworkError)
    expect(error.message).toBe(NETWORK_ERROR_MESSAGE)
  })

  it('reports a failed session request with the server message', async () => {
    const { run } = setup({
      'POST /plugin/auth/sessions': () => errorEnvelope(400, 'FST_ERR_CTP_EMPTY_JSON_BODY', 'Body cannot be empty'),
    })

    const error: any = await run().catch((e: any) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('Body cannot be empty')
  })

  it('rejects an authorized answer without tokens', async () => {
    const { run } = setup({
      'POST /plugin/auth/sessions': () => created(),
      'GET /plugin/auth/sessions/s-1': poll('authorized'),
    })

    await expect(run()).rejects.toBeInstanceOf(ApiError)
  })
})
