// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { SESSION_ENDED_MESSAGE } from './messages'

/**
 * The plugin session is gone (expired, revoked, signed out elsewhere, password changed) and the
 * stored tokens were removed. The only way forward is a new sign in.
 */
export class ReauthRequiredError extends Error {
  constructor(message: string = SESSION_ENDED_MESSAGE) {
    super(message)
    this.name = 'ReauthRequiredError'
  }

  static is(error: unknown): error is ReauthRequiredError {
    return error instanceof ReauthRequiredError
  }
}
