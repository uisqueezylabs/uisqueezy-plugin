// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * The only place the plugin talks to the UISqueezy API. Runs on the main thread (code.ts), so the
 * refresh below is single-flight for every request the plugin makes.
 *
 * Session rules (uisqueezy-backend/docs/figma-plugin-handoff-2026-11.md §2–3):
 * - Bearer is always the access token (15 min). On 401: one refresh, then the request once more.
 * - The refresh token (7 days) is single use and rotates on every refresh. The new pair is stored
 *   before anything else; reusing a used token more than 10 s later revokes the whole session.
 * - Tokens are read from storage on every request and refresh, because another plugin window
 *   (same user, another Figma file) may have rotated them a moment ago.
 * - Requests without a body send no content-type (the backend answers 400 to an empty JSON body).
 */

import type { PluginSession } from '../../types'
import {
  ApiError,
  NetworkError,
  ReauthRequiredError,
  SESSION_ENDED_MESSAGE,
  SIGN_IN_REQUIRED_MESSAGE,
  isReauthRequired,
} from './errors'
import { jwtExpiresAt, readTokenPair, toApiError, unwrapEnvelope } from './http'

export interface SessionStore {
  read(): Promise<PluginSession | null>
  /** Must persist the whole session in one write (refresh and access token together). */
  write(session: PluginSession): Promise<void>
  clear(): Promise<void>
}

export interface ApiClientOptions {
  /** API root including the version, e.g. https://api.example.com/api/v1 */
  baseUrl: string
  store: SessionStore
  fetch?: typeof fetch
  now?: () => number
  sleep?: (ms: number) => Promise<void>
  /** Per request; Figma's fetch has no AbortController, so a timed out request is only abandoned. */
  timeoutMs?: number
  /** Called once when a request finds the session gone (tokens already cleared). */
  onSessionEnded?: (error: ReauthRequiredError) => void | Promise<void>
  /** Sent with every request, e.g. the plugin version header. */
  headers?: Record<string, string>
  /**
   * The organization the user picked in the plugin; overrides the one the session was authorized
   * for. Only `GET /plugin/projects` reads it; project endpoints resolve access from the project.
   */
  organizationId?: () => string | null | undefined
}

/** Lets UISqueezy count requests per plugin version (legacy endpoint retirement). */
export const PLUGIN_VERSION_HEADER = 'X-UISqueezy-Plugin-Version'

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** Sent as JSON. Leave undefined for a body-less request (no content-type is sent then). */
  body?: unknown
  headers?: Record<string, string>
  /** false: no Bearer and no refresh, e.g. the legacy x-api-key endpoints. Default true. */
  auth?: boolean
  timeoutMs?: number
  /** Retry after 429 (the request was rejected before it ran). Default true. */
  retryOnRateLimit?: boolean
}

export interface ApiClient {
  request<T>(path: string, options?: RequestOptions): Promise<T>
  /** Rotates the session now; mostly for tests and diagnostics. */
  refresh(): Promise<PluginSession>
  /** Ends the plugin session on the server (best effort) and clears the stored tokens. */
  logout(): Promise<void>
}

export const DEFAULT_TIMEOUT_MS = 30_000
/** Refresh this long before the access token expires, to skip a 401 round trip. */
export const REFRESH_LEEWAY_MS = 60_000
/** The backend gives a used refresh token 10 s of grace; retry a lost refresh only inside it. */
export const REFRESH_RETRY_WINDOW_MS = 8_000
const RATE_LIMIT_RETRIES = 2
const MAX_RETRY_AFTER_MS = 5_000

const defaultSleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

export function createApiClient(options: ApiClientOptions): ApiClient {
  const baseUrl = options.baseUrl.replace(/\/+$/, '')
  const fetchImpl = options.fetch ?? ((input, init) => fetch(input, init))
  const now = options.now ?? (() => Date.now())
  const sleep = options.sleep ?? defaultSleep
  const defaultTimeout = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const { store } = options

  let refreshing: Promise<PluginSession> | null = null

  function isExpiringSoon(accessToken: string): boolean {
    const expiresAt = jwtExpiresAt(accessToken)
    return expiresAt !== null && expiresAt - now() <= REFRESH_LEEWAY_MS
  }

  async function expire(message = SESSION_ENDED_MESSAGE): Promise<never> {
    await store.clear().catch(() => undefined)
    throw new ReauthRequiredError(message)
  }

  async function send(path: string, request: RequestOptions, session: PluginSession | null): Promise<Response> {
    const headers: Record<string, string> = { ...(options.headers || {}), ...(request.headers || {}) }
    let body: string | undefined

    if (request.body !== undefined) {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify(request.body)
    }
    if (session) {
      headers.Authorization = `Bearer ${session.accessToken}`
      const organizationId = options.organizationId?.() || session.user?.organizationId
      if (organizationId) headers['x-organization-id'] = organizationId
    }

    const timeoutMs = request.timeoutMs ?? defaultTimeout
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      return await Promise.race([
        fetchImpl(`${baseUrl}${path}`, { method: request.method || 'GET', headers, body }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new NetworkError(undefined, 'timeout')), timeoutMs)
        }),
      ])
    } catch (error) {
      if (error instanceof NetworkError) throw error
      throw new NetworkError(undefined, error)
    } finally {
      if (timer !== undefined) clearTimeout(timer)
    }
  }

  function retryAfterMs(res: Response, attempt: number): number {
    let header: string | null = null
    try {
      header = res.headers?.get?.('retry-after') ?? null
    } catch {
      header = null
    }
    const seconds = header ? Number(header) : NaN
    const wait = Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : 1000 * (attempt + 1)
    return Math.min(wait, MAX_RETRY_AFTER_MS)
  }

  async function sendWithRateLimit(
    path: string,
    request: RequestOptions,
    session: PluginSession | null,
  ): Promise<Response> {
    const retries = request.retryOnRateLimit === false ? 0 : RATE_LIMIT_RETRIES
    for (let attempt = 0; ; attempt++) {
      const res = await send(path, request, session)
      if (res.status !== 429 || attempt >= retries) return res
      await sleep(retryAfterMs(res, attempt))
    }
  }

  async function doRefresh(usedAccessToken?: string): Promise<PluginSession> {
    const current = await store.read()
    if (!current?.refreshToken) return expire()

    // Another window already rotated the pair: use its access token instead of spending ours.
    if (
      usedAccessToken
      && current.accessToken
      && current.accessToken !== usedAccessToken
      && !isExpiringSoon(current.accessToken)
    ) {
      return current
    }

    const startedAt = now()
    let res: Response
    for (let attempt = 0; ; attempt++) {
      try {
        res = await send('/auth/refresh', {
          method: 'POST',
          body: { refreshToken: current.refreshToken },
          timeoutMs: REFRESH_RETRY_WINDOW_MS,
        }, null)
        break
      } catch (error) {
        // The refresh may have reached the server and spent the token. Inside the grace window
        // the same token returns a fresh pair, so one retry is safe; later it would revoke the
        // session. If both attempts fail the tokens stay: the server decides on the next try.
        if (error instanceof NetworkError && attempt === 0 && now() - startedAt < REFRESH_RETRY_WINDOW_MS) continue
        throw error
      }
    }

    if (res.status === 401 || res.status === 422) return expire()
    if (!res.ok) throw await toApiError(res)

    const pair = readTokenPair(await res.json().catch(() => null))
    if (!pair) throw new ApiError(502, 'UISqueezy sent an unexpected sign in response. Try again.')

    const next: PluginSession = { ...current, accessToken: pair.accessToken, refreshToken: pair.refreshToken }
    // One write with both tokens: the used refresh token must never outlive the new one in storage.
    await store.write(next)
    return next
  }

  function refresh(usedAccessToken?: string): Promise<PluginSession> {
    if (!refreshing) {
      refreshing = doRefresh(usedAccessToken).finally(() => {
        refreshing = null
      })
    }
    return refreshing
  }

  async function authorizedSession(): Promise<PluginSession> {
    const session = await store.read()
    if (!session?.accessToken || !session.refreshToken) return expire(SIGN_IN_REQUIRED_MESSAGE)
    if (!isExpiringSoon(session.accessToken)) return session

    try {
      return await refresh(session.accessToken)
    } catch (error) {
      if (isReauthRequired(error)) throw error
      return session // early refresh failed (offline, 5xx): try the request with what we have
    }
  }

  async function execute(path: string, request: RequestOptions): Promise<Response> {
    if (request.auth === false) return sendWithRateLimit(path, request, null)

    let session = await authorizedSession()
    const res = await sendWithRateLimit(path, request, session)
    if (res.status !== 401) return res

    session = await refresh(session.accessToken)
    const retried = await sendWithRateLimit(path, request, session)
    if (retried.status === 401) return expire()
    return retried
  }

  async function request<T>(path: string, init: RequestOptions = {}): Promise<T> {
    try {
      const res = await execute(path, init)
      if (!res.ok) throw await toApiError(res)

      const text = await res.text().catch(() => '')
      if (!text) return undefined as T
      try {
        return unwrapEnvelope<T>(JSON.parse(text))
      } catch {
        throw new ApiError(res.status, 'UISqueezy sent an unexpected response. Try again.')
      }
    } catch (error) {
      if (isReauthRequired(error) && options.onSessionEnded) {
        await Promise.resolve(options.onSessionEnded(error)).catch(() => undefined)
      }
      throw error
    }
  }

  async function logout(): Promise<void> {
    try {
      let session = await store.read()
      if (session?.accessToken) {
        // Body-less and without content-type, as the backend expects.
        const res = await send('/auth/logout', { method: 'POST' }, session)
        if (res.status === 401) {
          session = await refresh(session.accessToken)
          await send('/auth/logout', { method: 'POST' }, session)
        }
      }
    } catch {
      // Expired, revoked or offline: clearing the local tokens below is enough.
    } finally {
      await store.clear()
    }
  }

  return {
    request,
    refresh: () => refresh(),
    logout,
  }
}
