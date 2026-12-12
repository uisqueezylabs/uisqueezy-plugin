/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT, type MessageKey } from '@/i18n/i18n'

/**
 * User-facing text for the codes UISqueezy sends with push and pull results. The plugin writes its
 * own text from the code; the server's `message` is only a fallback for codes this version does not
 * know yet.
 */
export class SyncResultText {
  /** Shown when a stored or fresh ack was refused because the links moved on (OUTDATED_ACK). */
  static get OUTDATED_ACK(): string {
    return CURRENT.t('messages.result.outdatedAck')
  }

  /** Ack `rejected[].code`. */
  private static readonly REJECTION_CODES = new Set([
    'TOKEN_NOT_FOUND',
    'FIGMA_VARIABLE_TAKEN',
    'DUPLICATE_IN_ACK',
    'MISSING_FIELDS',
    'TOKEN_NOT_DELETED',
    'OUTDATED_ACK',
  ])

  /** Manifest `unsupported[].reason`. */
  private static readonly UNSUPPORTED_CODES = new Set(['UNSUPPORTED_TYPE', 'UNSUPPORTED_UNIT', 'UNSUPPORTED_VALUE'])

  /** Pull report `warnings[].code`: a short tag shown next to the server's detail. */
  private static readonly WARNING_CODES = new Set([
    'FIGMA_ALIAS_UNLINKED',
    'FIGMA_ALIAS_INVALID',
    'MODE_AXIS_CONFLICT',
    'FIGMA_MODE_UNKNOWN',
    'FIGMA_MODES_LIMITED',
  ])

  static rejection(code: string | undefined, message?: string): string {
    return SyncResultText.pick('rejection', SyncResultText.REJECTION_CODES, code, message)
  }

  static unsupported(reason: string | undefined, message?: string): string {
    return SyncResultText.pick('unsupported', SyncResultText.UNSUPPORTED_CODES, reason, message)
  }

  static warningTag(code: string | undefined): string {
    return SyncResultText.pick('warning', SyncResultText.WARNING_CODES, code, undefined)
  }

  private static pick(
    group: 'rejection' | 'unsupported' | 'warning',
    known: ReadonlySet<string>,
    code: string | undefined,
    fallback: string | undefined,
  ): string {
    if (code && known.has(code)) return CURRENT.t(`messages.result.${group}.${code}` as MessageKey)
    return fallback?.trim() || CURRENT.t(`messages.result.${group}.generic`)
  }
}
