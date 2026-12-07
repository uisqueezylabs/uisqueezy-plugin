/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** The backend answered with a non-2xx status. `message` is safe to show to the user as is. */
export class ApiError extends Error {
  readonly status: number
  /** `data.code` of the error envelope, e.g. INSUFFICIENT_CREDITS, RATE_LIMITED, INVALID_ID. */
  readonly code?: string
  /** `data.message` of the error envelope, untranslated; for logs. */
  readonly serverMessage?: string

  constructor(status: number, message: string, code?: string, serverMessage?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.serverMessage = serverMessage
  }

  static is(error: unknown, code?: string): error is ApiError {
    return error instanceof ApiError && (code === undefined || error.code === code)
  }
}
