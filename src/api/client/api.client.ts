/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IApiClient, IApiClientOptions, IApiTextResponse, IRequestOptions } from '@/api/client/interfaces/client'
import { ApiError } from '@/api/errors/api.error'
import { ReauthRequiredError } from '@/api/errors/reauth-required.error'
import { ApiErrorFactory } from '@/api/http/api-error.factory'
import { HttpTransport } from '@/api/http/http.transport'
import { ResponseEnvelope } from '@/api/http/response.envelope'
import { SessionManager } from '@/api/session/session.manager'
import { CURRENT } from '@/i18n/i18n'
import type { IPluginSession } from '@/types'

/**
 * The only place the plugin talks to the UISqueezy API. Runs on the main thread (`src/code.ts` /
 * `PluginHost`), never in the UI iframe: tokens live in `figma.clientStorage`.
 * Bearer is always the access token (15 min). On 401: one refresh, then the request once more.
 */
export class ApiClient implements IApiClient {
  /** Lets UISqueezy count requests per plugin version (legacy endpoint retirement). */
  static readonly VERSION_HEADER = 'X-UISqueezy-Plugin-Version'

  private readonly transport: HttpTransport
  private readonly session: SessionManager

  constructor(private readonly options: IApiClientOptions) {
    this.transport = new HttpTransport({
      baseUrl: options.baseUrl,
      fetch: options.fetch,
      sleep: options.sleep,
      timeoutMs: options.timeoutMs,
      headers: options.headers,
    })
    this.session = new SessionManager(options.store, this.transport, options.now ?? (() => Date.now()))
  }

  async request<T>(path: string, init: IRequestOptions = {}): Promise<T> {
    try {
      const res = await this.execute(path, init)
      if (!res.ok) throw await ApiErrorFactory.fromResponse(res)

      const text = await res.text().catch(() => '')
      if (!text) return undefined as T
      try {
        return ResponseEnvelope.unwrap<T>(JSON.parse(text))
      } catch {
        throw new ApiError(res.status, CURRENT.t('messages.api.unexpected'))
      }
    } catch (error) {
      if (ReauthRequiredError.is(error) && this.options.onSessionEnded) {
        await Promise.resolve(this.options.onSessionEnded(error)).catch(() => undefined)
      }
      throw error
    }
  }

  /** For endpoints that send a file instead of the JSON envelope, e.g. token exports. */
  async requestText(path: string, init: IRequestOptions = {}): Promise<IApiTextResponse> {
    try {
      const res = await this.execute(path, init)
      if (!res.ok) throw await ApiErrorFactory.fromResponse(res)
      return { text: await res.text(), header: (name: string) => ApiClient.header(res, name) }
    } catch (error) {
      if (ReauthRequiredError.is(error) && this.options.onSessionEnded) {
        await Promise.resolve(this.options.onSessionEnded(error)).catch(() => undefined)
      }
      throw error
    }
  }

  /** Figma's fetch answers with `headersObject` (lowercase keys) instead of `Headers`. */
  private static header(res: Response, name: string): string | null {
    const figmaHeaders = (res as Response & { headersObject?: Record<string, string> }).headersObject
    if (figmaHeaders) return figmaHeaders[name.toLowerCase()] ?? null
    return res.headers?.get?.(name) ?? null
  }

  refresh(): Promise<IPluginSession> {
    return this.session.refresh()
  }

  async logout(): Promise<void> {
    try {
      let session = await this.session.read()
      if (session?.accessToken) {
        const res = await this.transport.send('/auth/logout', { method: 'POST', headers: this.authHeaders(session) })
        if (res.status === 401) {
          session = await this.session.refresh(session.accessToken)
          await this.transport.send('/auth/logout', { method: 'POST', headers: this.authHeaders(session) })
        }
      }
    } catch {
    } finally {
      await this.session.clear()
    }
  }

  private async execute(path: string, request: IRequestOptions): Promise<Response> {
    if (request.auth === false) return this.transport.sendWithRateLimit(path, request)

    let session = await this.session.authorizedSession()
    const res = await this.sendAuthorized(path, request, session)
    if (res.status !== 401) return res

    session = await this.session.refresh(session.accessToken)
    const retried = await this.sendAuthorized(path, request, session)
    if (retried.status === 401) return this.session.expire()
    return retried
  }

  private sendAuthorized(path: string, request: IRequestOptions, session: IPluginSession): Promise<Response> {
    return this.transport.sendWithRateLimit(path, {
      ...request,
      headers: { ...(request.headers || {}), ...this.authHeaders(session) },
    })
  }

  private authHeaders(session: IPluginSession): Record<string, string> {
    const headers: Record<string, string> = { Authorization: `Bearer ${session.accessToken}` }
    const organizationId = this.options.organizationId?.() || session.user?.organizationId
    if (organizationId) headers['x-organization-id'] = organizationId
    return headers
  }
}
