/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ReauthRequiredError } from '@/api'
import { CURRENT } from '@/i18n/i18n'
import { uiMessenger } from '../messengers'

/**
 * Formats host errors and posts them to the UI (skipping session-ended, already reported).
 */
export class HostErrorReporter {
  static message(err: unknown): string {
    if (err instanceof Error) return err.message
    if (typeof err === 'string') return err
    if (err && typeof err === 'object' && 'message' in err) {
      const message = (err as { message?: unknown }).message
      if (typeof message === 'string') return message
    }

    try {
      return JSON.stringify(err)
    } catch {
      return CURRENT.t('messages.host.unexpected')
    }
  }

  /** Generic error to the UI; a lost session was already reported as `session-ended`. */
  static report(err: unknown): void {
    if (ReauthRequiredError.is(err)) return
    uiMessenger.send({ type: 'error', message: HostErrorReporter.message(err) })
  }
}
