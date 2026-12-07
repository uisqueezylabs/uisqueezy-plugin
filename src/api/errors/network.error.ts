/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** The request did not get an answer (offline, DNS, timeout). It may or may not have reached the server. */
export class NetworkError extends Error {
  static readonly MESSAGE = 'Could not reach UISqueezy. Check your connection and try again.'

  readonly cause?: unknown

  constructor(message: string = NetworkError.MESSAGE, cause?: unknown) {
    super(message)
    this.name = 'NetworkError'
    this.cause = cause
  }

  static is(error: unknown): error is NetworkError {
    return error instanceof NetworkError
  }
}
