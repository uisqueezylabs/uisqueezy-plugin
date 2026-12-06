// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface ITokenPair {
  accessToken: string
  refreshToken: string
}

export interface IErrorEnvelope {
  code?: string
  message?: string
  /** 402 INSUFFICIENT_CREDITS: credits the action needs and the current balance (may be absent). */
  required?: number
  balance?: number
}

export interface IHttpTransportOptions {
  /** API root including the version, e.g. https://api.example.com/api/v1 */
  baseUrl: string
  fetch?: typeof fetch
  sleep?: (ms: number) => Promise<void>
  /** Per request; Figma's fetch has no AbortController, so a timed out request is only abandoned. */
  timeoutMs?: number
  /** Sent with every request, e.g. the plugin version header. */
  headers?: Record<string, string>
}

export interface ISendOptions {
  method?: HttpMethod
  /** Sent as JSON. Leave undefined for a body-less request (no content-type is sent then). */
  body?: unknown
  headers?: Record<string, string>
  timeoutMs?: number
  /** Retry after 429 (the request was rejected before it ran). Default true. */
  retryOnRateLimit?: boolean
}
