// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { NETWORK_ERROR_MESSAGE } from './messages'

/** The request did not get an answer (offline, DNS, timeout). It may or may not have reached the server. */
export class NetworkError extends Error {
  readonly cause?: unknown

  constructor(message: string = NETWORK_ERROR_MESSAGE, cause?: unknown) {
    super(message)
    this.name = 'NetworkError'
    this.cause = cause
  }

  static is(error: unknown): error is NetworkError {
    return error instanceof NetworkError
  }
}
