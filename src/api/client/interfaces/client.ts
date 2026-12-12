/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ReauthRequiredError } from '@/api/errors/reauth-required.error'
import type { ISendOptions } from '@/api/http/interfaces/transport'
import type { ISessionStore } from '@/api/session/interfaces/store'
import type { IPluginSession } from '@/types'

export type { ISessionStore }

export interface IApiClientOptions {
  /** API root including the version, e.g. https://api.example.com/api/v1 */
  baseUrl: string
  store: ISessionStore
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

export interface IRequestOptions extends ISendOptions {
  /** false: no Bearer and no refresh, e.g. the legacy x-api-key endpoints. Default true. */
  auth?: boolean
}

export interface IApiTextResponse {
  text: string
  /** A response header, or null when it was not sent. */
  header: (name: string) => string | null
}

export interface IApiClient {
  request<T>(path: string, options?: IRequestOptions): Promise<T>
  requestText(path: string, options?: IRequestOptions): Promise<IApiTextResponse>
  /** Rotates the session now; mostly for tests and diagnostics. */
  refresh(): Promise<IPluginSession>
  /** Ends the plugin session on the server (best effort) and clears the stored tokens. */
  logout(): Promise<void>
}
