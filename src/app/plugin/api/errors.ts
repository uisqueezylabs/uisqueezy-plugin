// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * Errors raised by the API client. Every `message` is safe to show to the user as is; the raw
 * server text stays on `serverMessage` for logs.
 */

export const SIGN_IN_REQUIRED_MESSAGE = 'Please sign in to UISqueezy first.'
export const SESSION_ENDED_MESSAGE = 'Your UISqueezy session has ended. Please sign in again.'
export const NETWORK_ERROR_MESSAGE = 'Could not reach UISqueezy. Check your connection and try again.'

/** The backend answered with a non-2xx status. */
export class ApiError extends Error {
  readonly status: number
  /** `data.code` of the error envelope, e.g. INSUFFICIENT_CREDITS, RATE_LIMITED, INVALID_ID. */
  readonly code?: string
  /** `data.message` of the error envelope, untranslated. */
  readonly serverMessage?: string

  constructor(status: number, message: string, code?: string, serverMessage?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.serverMessage = serverMessage
  }
}

/**
 * The plugin session is gone (expired, revoked, signed out elsewhere, password changed) and the
 * stored tokens were removed. The only way forward is a new sign in.
 */
export class ReauthRequiredError extends Error {
  constructor(message: string = SESSION_ENDED_MESSAGE) {
    super(message)
    this.name = 'ReauthRequiredError'
  }
}

/** The request did not get an answer (offline, DNS, timeout). It may or may not have reached the server. */
export class NetworkError extends Error {
  readonly cause?: unknown

  constructor(message: string = NETWORK_ERROR_MESSAGE, cause?: unknown) {
    super(message)
    this.name = 'NetworkError'
    this.cause = cause
  }
}

export function isReauthRequired(error: unknown): error is ReauthRequiredError {
  return error instanceof ReauthRequiredError
}

export function isApiError(error: unknown, code?: string): error is ApiError {
  return error instanceof ApiError && (code === undefined || error.code === code)
}
