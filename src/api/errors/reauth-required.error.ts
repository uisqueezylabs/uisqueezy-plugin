/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT } from '@/i18n/i18n'

/**
 * The plugin session is gone (expired, revoked, signed out elsewhere, password changed) and the
 * stored tokens were removed. The only way forward is a new sign in.
 */
export class ReauthRequiredError extends Error {
  static get SESSION_ENDED(): string {
    return CURRENT.t('messages.api.sessionEnded')
  }
  static get SIGN_IN_REQUIRED(): string {
    return CURRENT.t('messages.api.signInRequired')
  }

  constructor(message: string = ReauthRequiredError.SESSION_ENDED) {
    super(message)
    this.name = 'ReauthRequiredError'
  }

  static is(error: unknown): error is ReauthRequiredError {
    return error instanceof ReauthRequiredError
  }
}
