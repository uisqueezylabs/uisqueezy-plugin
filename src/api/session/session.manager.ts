/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import { ApiError } from '@/api/errors/api.error'
import { NetworkError } from '@/api/errors/network.error'
import { ReauthRequiredError } from '@/api/errors/reauth-required.error'
import { ApiErrorFactory } from '@/api/http/api-error.factory'
import type { HttpTransport } from '@/api/http/http.transport'
import { Jwt } from '@/api/http/jwt'
import { ResponseEnvelope } from '@/api/http/response.envelope'
import type { ISessionStore } from '@/api/session/interfaces/store'
import type { IPluginSession } from '@/types'

/**
 * Keeps the access token fresh (uisqueezy-backend/docs/figma-plugin-handoff-2026-11.md §2–3):
 * - The refresh token (7 days) is single use and rotates on every refresh. The new pair is stored
 *   before anything else; reusing a used token more than 10 s later revokes the whole session.
 * - Tokens are read from storage on every request and refresh, because another plugin window
 *   (same user, another Figma file) may have rotated them a moment ago.
 * - One instance per main thread, so the refresh is single-flight for every request.
 */
export class SessionManager {
  /** Refresh this long before the access token expires, to skip a 401 round trip. */
  static readonly REFRESH_LEEWAY_MS = 60_000
  /** The backend gives a used refresh token 10 s of grace; retry a lost refresh only inside it. */
  static readonly RETRY_WINDOW_MS = 8_000

  private refreshing: Promise<IPluginSession> | null = null

  constructor(
    private readonly store: ISessionStore,
    private readonly transport: HttpTransport,
    private readonly now: () => number,
  ) {}

  read(): Promise<IPluginSession | null> {
    return this.store.read()
  }

  clear(): Promise<void> {
    return this.store.clear()
  }

  /** The stored session, refreshed first when its access token is about to expire. */
  async authorizedSession(): Promise<IPluginSession> {
    const session = await this.store.read()
    if (!session?.accessToken || !session.refreshToken) {
      return this.expire(ReauthRequiredError.SIGN_IN_REQUIRED)
    }
    if (!this.isExpiringSoon(session.accessToken)) return session

    try {
      return await this.refresh(session.accessToken)
    } catch (error) {
      if (ReauthRequiredError.is(error)) throw error
      return session
    }
  }

  /** Single-flight: callers that arrive while a refresh runs share its result. */
  refresh(usedAccessToken?: string): Promise<IPluginSession> {
    if (!this.refreshing) {
      this.refreshing = this.doRefresh(usedAccessToken).finally(() => {
        this.refreshing = null
      })
    }
    return this.refreshing
  }

  /** Clears the stored tokens and throws `ReauthRequiredError`. */
  async expire(message = ReauthRequiredError.SESSION_ENDED): Promise<never> {
    await this.store.clear().catch(() => undefined)
    throw new ReauthRequiredError(message)
  }

  private isExpiringSoon(accessToken: string): boolean {
    const expiresAt = Jwt.expiresAt(accessToken)
    return expiresAt !== null && expiresAt - this.now() <= SessionManager.REFRESH_LEEWAY_MS
  }

  /**
   * Rotates the token pair. A lost refresh may already have spent the token on the server: the
   * backend's grace window returns a fresh pair for the same token, so one retry inside
   * `RETRY_WINDOW_MS` is safe, while a later one would revoke the session.
   * Both tokens are written in one call so a used refresh token never outlives the new one.
   */
  private async doRefresh(usedAccessToken?: string): Promise<IPluginSession> {
    const current = await this.store.read()
    if (!current?.refreshToken) return this.expire()

    if (
      usedAccessToken &&
      current.accessToken &&
      current.accessToken !== usedAccessToken &&
      !this.isExpiringSoon(current.accessToken)
    ) {
      return current
    }

    const res = await this.sendRefresh(current.refreshToken)

    if (res.status === 401 || res.status === 422) return this.expire()
    if (!res.ok) throw await ApiErrorFactory.fromResponse(res)

    const pair = ResponseEnvelope.readTokenPair(await res.json().catch(() => null))
    if (!pair) throw new ApiError(502, 'UISqueezy sent an unexpected sign in response. Try again.')

    const next: IPluginSession = { ...current, accessToken: pair.accessToken, refreshToken: pair.refreshToken }
    await this.store.write(next)
    return next
  }

  private async sendRefresh(refreshToken: string): Promise<Response> {
    const startedAt = this.now()
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.transport.send('/auth/refresh', {
          method: 'POST',
          body: { refreshToken },
          timeoutMs: SessionManager.RETRY_WINDOW_MS,
        })
      } catch (error) {
        if (
          error instanceof NetworkError &&
          attempt === 0 &&
          this.now() - startedAt < SessionManager.RETRY_WINDOW_MS
        ) {
          continue
        }
        throw error
      }
    }
  }
}
