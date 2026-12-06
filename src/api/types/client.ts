// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IPluginSession } from '@/types'
import type { ReauthRequiredError } from '@/api/errors/reauth-required-error'
import type { ISendOptions } from './http'

export interface ISessionStore {
  read(): Promise<IPluginSession | null>
  /** Must persist the whole session in one write (refresh and access token together). */
  write(session: IPluginSession): Promise<void>
  clear(): Promise<void>
}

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

export interface IApiClient {
  request<T>(path: string, options?: IRequestOptions): Promise<T>
  /** Rotates the session now; mostly for tests and diagnostics. */
  refresh(): Promise<IPluginSession>
  /** Ends the plugin session on the server (best effort) and clears the stored tokens. */
  logout(): Promise<void>
}
