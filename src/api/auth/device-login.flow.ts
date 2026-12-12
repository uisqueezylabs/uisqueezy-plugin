/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type {
  DeviceLoginResult,
  ICreatedLoginSession,
  IDeviceLoginOptions,
  ILoginPollResponse,
} from '@/api/auth/interfaces/device-login'
import { ApiError } from '@/api/errors/api.error'
import { ApiErrorFactory } from '@/api/http/api-error.factory'
import { HttpTransport } from '@/api/http/http.transport'
import { ResponseEnvelope } from '@/api/http/response.envelope'
import { CURRENT } from '@/i18n/i18n'
import type { IPluginSession } from '@/types'

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Device-flow sign in:
 *   1. POST /plugin/auth/sessions            → sessionId, verificationUrl, expiresAt, pollInterval
 *   2. The user approves in the browser.
 *   3. GET  /plugin/auth/sessions/:sessionId → pending | authorized | consumed | expired
 * Tokens come back exactly once, with the first `authorized` answer; after that the session is
 * `consumed`. Polls therefore run strictly one after another, never in parallel.
 */
export class DeviceLoginFlow {
  static readonly CREATE_SESSION_TIMEOUT_MS = 20_000
  static readonly POLL_TIMEOUT_MS = 15_000
  static readonly DEFAULT_LIFETIME_MS = 10 * 60 * 1000

  /** Sign-in progress and outcome texts, in the plugin's language when read. */
  static readonly MESSAGES = {
    get opening() {
      return CURRENT.t('common.openingSignIn')
    },
    get waiting() {
      return CURRENT.t('messages.auth.waiting')
    },
    get reconnecting() {
      return CURRENT.t('messages.auth.reconnecting')
    },
    get expired() {
      return CURRENT.t('messages.auth.expired')
    },
    get consumed() {
      return CURRENT.t('messages.auth.consumed')
    },
  }

  private readonly transport: HttpTransport
  private readonly now: () => number
  private readonly sleep: (ms: number) => Promise<void>

  constructor(private readonly options: IDeviceLoginOptions) {
    this.transport = new HttpTransport({ baseUrl: options.baseUrl, fetch: options.fetch })
    this.now = options.now ?? (() => Date.now())
    this.sleep = options.sleep ?? defaultSleep
  }

  /** Creates the sign in session with no body and no content-type: an empty JSON body gets a 400. */
  async run(): Promise<DeviceLoginResult> {
    const { options } = this
    options.onProgress(DeviceLoginFlow.MESSAGES.opening)

    const created = await this.createSession()
    if (this.isCancelled()) return { status: 'cancelled' }

    options.openUrl(created.verificationUrl)
    options.onProgress(DeviceLoginFlow.MESSAGES.waiting)

    const expiresAt = created.expiresAt ? Date.parse(created.expiresAt) : NaN
    const deadline = Number.isFinite(expiresAt) ? expiresAt : this.now() + DeviceLoginFlow.DEFAULT_LIFETIME_MS
    const intervalMs = Math.max(created.pollInterval || 2, 1) * 1000
    let lostConnection = false

    while (this.now() < deadline) {
      await this.sleep(intervalMs)
      if (this.isCancelled()) return { status: 'cancelled' }

      let res: Response
      try {
        res = await this.transport.send(`/plugin/auth/sessions/${encodeURIComponent(created.sessionId)}`, {
          timeoutMs: DeviceLoginFlow.POLL_TIMEOUT_MS,
        })
      } catch {
        if (!lostConnection) options.onProgress(DeviceLoginFlow.MESSAGES.reconnecting)
        lostConnection = true
        continue
      }
      if (this.isCancelled()) return { status: 'cancelled' }

      if (res.status === 404 || res.status === 410) {
        return { status: 'expired', message: DeviceLoginFlow.MESSAGES.expired }
      }
      if (res.status === 429 || res.status >= 500) continue
      if (!res.ok) throw await ApiErrorFactory.fromResponse(res)

      if (lostConnection) {
        lostConnection = false
        options.onProgress(DeviceLoginFlow.MESSAGES.waiting)
      }

      const poll = ResponseEnvelope.unwrap<ILoginPollResponse>(await res.json())
      if (poll?.status === 'pending') continue
      if (poll?.status === 'expired') return { status: 'expired', message: DeviceLoginFlow.MESSAGES.expired }
      if (poll?.status === 'consumed') return { status: 'consumed', message: DeviceLoginFlow.MESSAGES.consumed }
      if (poll?.status !== 'authorized') continue

      return { status: 'authorized', session: DeviceLoginFlow.toSession(poll) }
    }

    return { status: 'expired', message: DeviceLoginFlow.MESSAGES.expired }
  }

  private async createSession(): Promise<ICreatedLoginSession> {
    const res = await this.transport.send('/plugin/auth/sessions', {
      method: 'POST',
      timeoutMs: DeviceLoginFlow.CREATE_SESSION_TIMEOUT_MS,
    })
    if (!res.ok) throw await ApiErrorFactory.fromResponse(res)
    const created = ResponseEnvelope.unwrap<ICreatedLoginSession>(await res.json())
    if (!created?.sessionId || !created.verificationUrl) {
      throw new ApiError(502, CURRENT.t('messages.auth.unexpected'))
    }
    return created
  }

  private isCancelled(): boolean {
    return this.options.isCancelled?.() === true
  }

  private static toSession(poll: ILoginPollResponse): IPluginSession {
    if (!poll.accessToken || !poll.refreshToken || !poll.user) {
      throw new ApiError(502, CURRENT.t('messages.auth.incomplete'))
    }
    return { accessToken: poll.accessToken, refreshToken: poll.refreshToken, user: poll.user }
  }
}
