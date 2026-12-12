/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT } from '@/i18n/i18n'

/** The request did not get an answer (offline, DNS, timeout). It may or may not have reached the server. */
export class NetworkError extends Error {
  static get MESSAGE(): string {
    return CURRENT.t('messages.api.network')
  }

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
