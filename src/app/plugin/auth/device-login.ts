// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * Device-flow sign in (uisqueezy-backend/docs/figma-plugin-handoff-2026-11.md §2.1):
 *   1. POST /plugin/auth/sessions            → sessionId, verificationUrl, expiresAt, pollInterval
 *   2. The user approves in the browser.
 *   3. GET  /plugin/auth/sessions/:sessionId → pending | authorized | consumed | expired
 * Tokens come back exactly once, with the first `authorized` answer; after that the session is
 * `consumed`. Polls therefore run strictly one after another, never in parallel.
 */

import type { PluginSession, PluginSessionUser } from '../../types'
import { ApiError, NetworkError } from '../api/errors'
import { toApiError, unwrapEnvelope } from '../api/http'

export const CREATE_SESSION_TIMEOUT_MS = 20_000
const POLL_TIMEOUT_MS = 15_000
const DEFAULT_LIFETIME_MS = 10 * 60 * 1000

export const LOGIN_MESSAGES = {
  opening: 'Opening UISqueezy sign in...',
  waiting: 'Waiting for browser approval...',
  reconnecting: 'Connection lost. Still waiting for browser approval...',
  expired: 'Sign in expired. Please try again.',
  consumed: 'This sign in was already used. Please sign in again.',
} as const

interface CreatedSession {
  sessionId: string
  userCode?: string
  verificationUrl: string
  expiresAt?: string
  pollInterval?: number
}

interface PollResponse {
  status: 'pending' | 'authorized' | 'consumed' | 'expired' | string
  accessToken?: string
  refreshToken?: string
  user?: PluginSessionUser
}

export type DeviceLoginResult =
  | { status: 'authorized'; session: PluginSession }
  | { status: 'expired' | 'consumed'; message: string }
  | { status: 'cancelled' }

export interface DeviceLoginOptions {
  /** API root including the version, e.g. https://api.example.com/api/v1 */
  baseUrl: string
  openUrl: (url: string) => void
  onProgress: (message: string) => void
  /** True once the user started another sign in or signed out; the loop stops quietly. */
  isCancelled?: () => boolean
  fetch?: typeof fetch
  now?: () => number
  sleep?: (ms: number) => Promise<void>
}

const defaultSleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new NetworkError(undefined, 'timeout')), ms)
      }),
    ])
  } catch (error) {
    throw error instanceof NetworkError ? error : new NetworkError(undefined, error)
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

export async function runDeviceLogin(options: DeviceLoginOptions): Promise<DeviceLoginResult> {
  const baseUrl = options.baseUrl.replace(/\/+$/, '')
  const fetchImpl = options.fetch ?? ((input, init) => fetch(input, init))
  const now = options.now ?? (() => Date.now())
  const sleep = options.sleep ?? defaultSleep
  const cancelled = () => options.isCancelled?.() === true

  options.onProgress(LOGIN_MESSAGES.opening)

  // No body and no content-type: an empty JSON body is rejected with 400.
  const createRes = await withTimeout(
    fetchImpl(`${baseUrl}/plugin/auth/sessions`, { method: 'POST' }),
    CREATE_SESSION_TIMEOUT_MS,
  )
  if (!createRes.ok) throw await toApiError(createRes)
  const created = unwrapEnvelope<CreatedSession>(await createRes.json())
  if (!created?.sessionId || !created.verificationUrl) {
    throw new ApiError(502, 'UISqueezy sent an unexpected sign in response. Try again.')
  }
  if (cancelled()) return { status: 'cancelled' }

  options.openUrl(created.verificationUrl)
  options.onProgress(LOGIN_MESSAGES.waiting)

  const expiresAt = created.expiresAt ? Date.parse(created.expiresAt) : NaN
  const deadline = Number.isFinite(expiresAt) ? expiresAt : now() + DEFAULT_LIFETIME_MS
  const intervalMs = Math.max(created.pollInterval || 2, 1) * 1000
  let lostConnection = false

  while (now() < deadline) {
    await sleep(intervalMs)
    if (cancelled()) return { status: 'cancelled' }

    let res: Response
    try {
      res = await withTimeout(
        fetchImpl(`${baseUrl}/plugin/auth/sessions/${encodeURIComponent(created.sessionId)}`),
        POLL_TIMEOUT_MS,
      )
    } catch {
      // Offline for a moment: keep waiting until the session itself expires.
      if (!lostConnection) options.onProgress(LOGIN_MESSAGES.reconnecting)
      lostConnection = true
      continue
    }
    if (cancelled()) return { status: 'cancelled' }

    if (res.status === 404 || res.status === 410) return { status: 'expired', message: LOGIN_MESSAGES.expired }
    if (res.status === 429 || res.status >= 500) continue
    if (!res.ok) throw await toApiError(res)

    if (lostConnection) {
      lostConnection = false
      options.onProgress(LOGIN_MESSAGES.waiting)
    }

    const poll = unwrapEnvelope<PollResponse>(await res.json())
    if (poll?.status === 'pending') continue
    if (poll?.status === 'expired') return { status: 'expired', message: LOGIN_MESSAGES.expired }
    if (poll?.status === 'consumed') return { status: 'consumed', message: LOGIN_MESSAGES.consumed }
    if (poll?.status !== 'authorized') continue

    if (!poll.accessToken || !poll.refreshToken || !poll.user) {
      throw new ApiError(502, 'UISqueezy sent an incomplete sign in response. Please sign in again.')
    }
    return {
      status: 'authorized',
      session: { accessToken: poll.accessToken, refreshToken: poll.refreshToken, user: poll.user },
    }
  }

  return { status: 'expired', message: LOGIN_MESSAGES.expired }
}
