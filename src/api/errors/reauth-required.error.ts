/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/**
 * The plugin session is gone (expired, revoked, signed out elsewhere, password changed) and the
 * stored tokens were removed. The only way forward is a new sign in.
 */
export class ReauthRequiredError extends Error {
  static readonly SESSION_ENDED = 'Your UISqueezy session has ended. Please sign in again.'
  static readonly SIGN_IN_REQUIRED = 'Please sign in to UISqueezy first.'

  constructor(message: string = ReauthRequiredError.SESSION_ENDED) {
    super(message)
    this.name = 'ReauthRequiredError'
  }

  static is(error: unknown): error is ReauthRequiredError {
    return error instanceof ReauthRequiredError
  }
}
