/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import {
  API,
  accessToken,
  envelope,
  errorEnvelope,
  type IRecordedCall,
  MemoryStore,
  refreshResponse,
  scriptedFetch,
  session,
} from '@tests/helpers/fake-api'
import { describe, expect, it, vi } from 'vitest'
import { PLUGIN_VERSION_HEADER } from '@/api/client'
import { ApiClient } from '@/api/client/api.client'
import {
  ApiError,
  NetworkError,
  ReauthRequiredError,
  SESSION_ENDED_MESSAGE,
  SIGN_IN_REQUIRED_MESSAGE,
} from '@/api/errors'
import type { IApiClientOptions } from '@/api/types'

const NOW = 1_800_000_000_000

function setup(
  routes: Parameters<typeof scriptedFetch>[0],
  store = new MemoryStore(session()),
  extra: Partial<IApiClientOptions> = {},
) {
  const http = scriptedFetch(routes)
  const sleep = vi.fn(async (_ms: number) => undefined)
  const onSessionEnded = vi.fn()
  const client = new ApiClient({
    baseUrl: API,
    store,
    fetch: http.fetch,
    now: () => NOW,
    sleep,
    onSessionEnded,
    ...extra,
  })
  return { client, http, store, sleep, onSessionEnded }
}

/** Answers 401 to the given access tokens and `data` to any other. */
const byToken =
  (expired: string[], data: unknown = [{ id: 'p1' }]) =>
  (call: IRecordedCall) =>
    expired.includes(call.headers.Authorization?.replace('Bearer ', '') ?? '')
      ? errorEnvelope(401, 'UNAUTHORIZED', 'Invalid token')
      : envelope(data)

describe('API client: requestText', () => {
  it('returns a file body and its headers as they are', async () => {
    const { client, http } = setup({
      'GET /ui/variables/p1/export?format=css': () =>
        new Response(':root {\n}', { status: 200, headers: { 'X-UISqueezy-Export-Warnings': '2' } }),
    })

    const response = await client.requestText('/ui/variables/p1/export?format=css')

    expect(response.text).toBe(':root {\n}')
    expect(response.header('X-UISqueezy-Export-Warnings')).toBe('2')
    expect(response.header('ETag')).toBeNull()
    expect(http.calls[0].headers.Authorization).toBe('Bearer access-1')
  })

  it("reads headers from Figma's headersObject", async () => {
    const figmaResponse = () => {
      const res = new Response('{}', { status: 200 }) as Response & { headersObject?: Record<string, string> }
      Object.defineProperty(res, 'headers', { value: undefined })
      res.headersObject = { 'x-uisqueezy-export-warnings': '4' }
      return res
    }
    const { client } = setup({ 'GET /ui/variables/p1/export?format=dtcg': figmaResponse })

    const response = await client.requestText('/ui/variables/p1/export?format=dtcg')

    expect(response.header('X-UISqueezy-Export-Warnings')).toBe('4')
    expect(response.header('ETag')).toBeNull()
  })

  it('turns error envelopes into ApiError', async () => {
    const { client } = setup({
      'GET /ui/variables/p1/export?format=x': () => errorEnvelope(400, 'BAD_REQUEST', 'Invalid format'),
    })

    await expect(client.requestText('/ui/variables/p1/export?format=x')).rejects.toBeInstanceOf(ApiError)
  })
})

describe('API client: requests', () => {
  it('sends the access token and organization, without content-type on a GET, and unwraps data', async () => {
    const { client, http } = setup({ 'GET /plugin/projects': () => envelope([{ id: 'p1' }]) })

    await expect(client.request('/plugin/projects')).resolves.toEqual([{ id: 'p1' }])

    const [call] = http.calls
    expect(call.headers.Authorization).toBe('Bearer access-1')
    expect(call.headers['x-organization-id']).toBe('org-1')
    expect(call.headers['Content-Type']).toBeUndefined()
    expect(call.body).toBeUndefined()
  })

  it('sends the client headers and the organization picked in the plugin', async () => {
    const { client, http } = setup({ 'GET /plugin/projects': () => envelope([]) }, undefined, {
      headers: { [PLUGIN_VERSION_HEADER]: '1.0.24' },
      organizationId: () => 'org-2',
    })

    await client.request('/plugin/projects')

    expect(http.calls[0].headers[PLUGIN_VERSION_HEADER]).toBe('1.0.24')
    expect(http.calls[0].headers['x-organization-id']).toBe('org-2')
  })

  it('sends JSON with content-type only when there is a body', async () => {
    const { client, http } = setup({ 'POST /plugin/pull/p1': () => envelope({ updated: 1 }) })

    await client.request('/plugin/pull/p1', { method: 'POST', body: { schemaVersion: 2 } })

    expect(http.calls[0].headers['Content-Type']).toBe('application/json')
    expect(http.calls[0].body).toBe('{"schemaVersion":2}')
  })

  it('without a session asks to sign in and sends nothing', async () => {
    const { client, http, onSessionEnded } = setup({}, new MemoryStore(null))

    const error: any = await client.request('/plugin/projects').catch((e: any) => e)

    expect(error).toBeInstanceOf(ReauthRequiredError)
    expect(error.message).toBe(SIGN_IN_REQUIRED_MESSAGE)
    expect(http.calls).toHaveLength(0)
    expect(onSessionEnded).toHaveBeenCalledOnce()
  })

  it('legacy API key requests carry no Bearer and are not refreshed on 401', async () => {
    const { client, http } = setup({
      'GET /figma/tokens/p1': () => errorEnvelope(401, 'UNAUTHORIZED', 'Geçersiz API key'),
    })

    const error: any = await client
      .request('/figma/tokens/p1', { auth: false, headers: { 'x-api-key': 'uisq_live_x' } })
      .catch((e: any) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(401)
    expect(error.message).toBe('Geçersiz API key')
    expect(http.calls).toHaveLength(1)
    expect(http.calls[0].headers.Authorization).toBeUndefined()
    expect(http.calls[0].headers['x-api-key']).toBe('uisq_live_x')
  })

  it('turns a hanging request into a NetworkError after the timeout', async () => {
    const { client } = setup({ 'GET /plugin/projects': () => new Promise<Response>(() => undefined) }, undefined, {
      timeoutMs: 5,
    })

    await expect(client.request('/plugin/projects')).rejects.toBeInstanceOf(NetworkError)
  })
})

describe('API client: refresh', () => {
  it('on 401 refreshes once, stores the rotated pair from data.data and retries', async () => {
    const { client, http, store } = setup({
      'GET /plugin/projects': byToken(['access-1']),
      'POST /auth/refresh': () => refreshResponse('access-2', 'refresh-2'),
    })

    await expect(client.request('/plugin/projects')).resolves.toEqual([{ id: 'p1' }])

    expect(JSON.parse(http.calls[1].body!)).toEqual({ refreshToken: 'refresh-1' })
    expect(http.calls[1].headers.Authorization).toBeUndefined()
    expect(store.writes).toEqual([expect.objectContaining({ accessToken: 'access-2', refreshToken: 'refresh-2' })])
    expect(store.value?.user.email).toBe('user@test.dev')
    expect(http.calls[2].headers.Authorization).toBe('Bearer access-2')
  })

  it('five requests failing together share a single refresh', async () => {
    const { client, http } = setup({
      'GET /plugin/projects': byToken(['access-1']),
      'POST /auth/refresh': () => refreshResponse('access-2', 'refresh-2'),
    })

    const results = await Promise.all(Array.from({ length: 5 }, () => client.request('/plugin/projects')))

    expect(results).toHaveLength(5)
    expect(http.count('POST /auth/refresh')).toBe(1)
  })

  it('uses the pair another plugin window already rotated instead of refreshing', async () => {
    const store = new MemoryStore(session())
    const { client, http } = setup(
      {
        'GET /plugin/projects': [
          () => {
            // Meanwhile another window refreshed and saved a new pair.
            store.value = session({ accessToken: 'access-9', refreshToken: 'refresh-9' })
            return errorEnvelope(401, 'UNAUTHORIZED', 'Invalid token')
          },
          byToken([]),
        ],
      },
      store,
    )

    await client.request('/plugin/projects')

    expect(http.count('POST /auth/refresh')).toBe(0)
    expect(http.calls[1].headers.Authorization).toBe('Bearer access-9')
  })

  it('refreshes ahead of time when the access token expires within a minute', async () => {
    const soon = accessToken('a', NOW, 30_000)
    const later = accessToken('b', NOW)
    const { client, http } = setup(
      {
        'POST /auth/refresh': () => refreshResponse(later, 'refresh-2'),
        'GET /plugin/projects': byToken([soon]),
      },
      new MemoryStore(session({ accessToken: soon })),
    )

    await client.request('/plugin/projects')

    expect(http.calls.map((c) => c.path)).toEqual(['/auth/refresh', '/plugin/projects'])
    expect(http.calls[1].headers.Authorization).toBe(`Bearer ${later}`)
  })

  it('401 after a successful refresh ends the session', async () => {
    const { client, store, onSessionEnded } = setup({
      'GET /plugin/projects': byToken(['access-1', 'access-2']),
      'POST /auth/refresh': () => refreshResponse('access-2', 'refresh-2'),
    })

    const error: any = await client.request('/plugin/projects').catch((e: any) => e)

    expect(error).toBeInstanceOf(ReauthRequiredError)
    expect(error.message).toBe(SESSION_ENDED_MESSAGE)
    expect(store.value).toBeNull()
    expect(onSessionEnded).toHaveBeenCalledOnce()
  })

  it.each([
    [401, 'Refresh token reuse detected'],
    [401, 'Refresh token revoked'],
    [422, 'refreshToken should not be empty'],
  ])('refresh answered %s (%s) clears the tokens and asks to sign in again', async (status, message) => {
    const { client, store } = setup({
      'GET /plugin/projects': byToken(['access-1']),
      'POST /auth/refresh': () => errorEnvelope(status, 'UNAUTHORIZED', message),
    })

    await expect(client.request('/plugin/projects')).rejects.toBeInstanceOf(ReauthRequiredError)
    expect(store.value).toBeNull()
  })

  it('a rate limited or failing refresh keeps the tokens', async () => {
    const { client, store, onSessionEnded } = setup({
      'GET /plugin/projects': byToken(['access-1']),
      'POST /auth/refresh': () => errorEnvelope(503, 'UNAVAILABLE', 'down'),
    })

    const error: any = await client.request('/plugin/projects').catch((e: any) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(503)
    expect(store.value?.refreshToken).toBe('refresh-1')
    expect(store.cleared).toBe(0)
    expect(onSessionEnded).not.toHaveBeenCalled()
  })

  it('retries a refresh lost on the network once, inside the grace window', async () => {
    const { client, http } = setup({
      'GET /plugin/projects': byToken(['access-1']),
      'POST /auth/refresh': [
        () => Promise.reject(new TypeError('Failed to fetch')),
        () => refreshResponse('access-2', 'refresh-2'),
      ],
    })

    await expect(client.request('/plugin/projects')).resolves.toBeTruthy()
    expect(http.count('POST /auth/refresh')).toBe(2)
    // Both attempts used the same (possibly spent) refresh token: the server's grace answers it.
    expect(http.calls.filter((c) => c.path === '/auth/refresh').map((c) => JSON.parse(c.body!).refreshToken)).toEqual([
      'refresh-1',
      'refresh-1',
    ])
  })

  it('gives up after the second lost refresh without clearing the tokens', async () => {
    const { client, http, store } = setup({
      'GET /plugin/projects': byToken(['access-1']),
      'POST /auth/refresh': () => Promise.reject(new TypeError('Failed to fetch')),
    })

    await expect(client.request('/plugin/projects')).rejects.toBeInstanceOf(NetworkError)
    expect(http.count('POST /auth/refresh')).toBe(2)
    expect(store.value?.refreshToken).toBe('refresh-1')
  })
})

describe('API client: rate limits and errors', () => {
  it('waits and retries after 429 without touching the tokens', async () => {
    const { client, sleep, store } = setup({
      'GET /plugin/projects': [
        () => errorEnvelope(429, 'RATE_LIMITED', 'Too many requests', { 'retry-after': '1' }),
        () => envelope([]),
      ],
    })

    await expect(client.request('/plugin/projects')).resolves.toEqual([])
    expect(sleep).toHaveBeenCalledWith(1000)
    expect(store.value?.accessToken).toBe('access-1')
  })

  it('stops after two retries and reports the rate limit', async () => {
    const { client, http } = setup({
      'GET /plugin/projects': () => errorEnvelope(429, 'RATE_LIMITED', 'Too many requests'),
    })

    const error: any = await client.request('/plugin/projects').catch((e: any) => e)

    expect(http.calls).toHaveLength(3)
    expect(error.code).toBe('RATE_LIMITED')
    expect(error.message).toBe('Too many requests. Wait a moment and try again.')
  })

  it.each([
    [
      402,
      'INSUFFICIENT_CREDITS',
      'Insufficient credits. Required: 10, available: 3',
      /needs 10, you have 3/,
      { required: 10, balance: 3 },
    ],
    [
      403,
      'FORBIDDEN',
      'You do not have write access to this project',
      /^You do not have write access to this project$/,
      {},
    ],
    [400, 'INVALID_ID', 'Invalid id', /Select the project again/, {}],
    [413, 'FST_ERR_CTP_BODY_TOO_LARGE', 'Request body is too large', /more data than UISqueezy accepts/, {}],
    [500, 'INTERNAL', 'boom', /having trouble/, {}],
  ])('%s %s shows a readable message', async (status, code, serverMessage, expected, extra) => {
    const { client } = setup({
      'POST /plugin/pull/p1': () => errorEnvelope(status, code, serverMessage, {}, extra),
    })

    const error: any = await client.request('/plugin/pull/p1', { method: 'POST', body: {} }).catch((e: any) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.code).toBe(code)
    expect(error.serverMessage).toBe(serverMessage)
    expect(error.message).toMatch(expected)
  })
})

describe('API client: logout', () => {
  it('posts without body or content-type, then clears the tokens', async () => {
    const { client, http, store } = setup({ 'POST /auth/logout': () => envelope(null) })

    await client.logout()

    expect(http.calls[0].headers.Authorization).toBe('Bearer access-1')
    expect(http.calls[0].headers['Content-Type']).toBeUndefined()
    expect(http.calls[0].body).toBeUndefined()
    expect(store.value).toBeNull()
  })

  it('refreshes an expired access token before logging out', async () => {
    const { client, http } = setup({
      'POST /auth/logout': byToken(['access-1'], null),
      'POST /auth/refresh': () => refreshResponse('access-2', 'refresh-2'),
    })

    await client.logout()

    expect(http.calls.map((c) => c.path)).toEqual(['/auth/logout', '/auth/refresh', '/auth/logout'])
    expect(http.calls[2].headers.Authorization).toBe('Bearer access-2')
  })

  it('still clears the tokens when the server cannot be reached', async () => {
    const { client, store, onSessionEnded } = setup({
      'POST /auth/logout': () => Promise.reject(new TypeError('offline')),
    })

    await client.logout()

    expect(store.value).toBeNull()
    expect(onSessionEnded).not.toHaveBeenCalled()
  })
})
