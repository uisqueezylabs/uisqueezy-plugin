/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/**
 * User-facing text for the codes UISqueezy sends with push and pull results. The plugin writes its
 * own text from the code; the server's `message` is only a fallback for codes this version does not
 * know yet (uisqueezy-backend/docs/figma-plugin-backend-answers-2026-12.md §2).
 */
export class SyncResultText {
  /** Shown when a stored or fresh ack was refused because the links moved on (OUTDATED_ACK). */
  static readonly OUTDATED_ACK =
    'This project changed since your last sync. Sync to Figma again to record the latest state.'

  /** Ack `rejected[].code`. */
  private static readonly REJECTION_TEXT: Record<string, string> = {
    TOKEN_NOT_FOUND: 'The token no longer exists in UISqueezy.',
    FIGMA_VARIABLE_TAKEN: 'This Figma variable is already linked to another token in the project.',
    DUPLICATE_IN_ACK: 'The same variable or token appeared twice in this sync.',
    MISSING_FIELDS: 'The sync result for this variable was incomplete.',
    TOKEN_NOT_DELETED: 'The token still exists in UISqueezy, so its variable was not marked as deleted.',
    OUTDATED_ACK: 'The project changed after this sync started.',
  }

  /** Manifest `unsupported[].reason`. */
  private static readonly UNSUPPORTED_TEXT: Record<string, string> = {
    UNSUPPORTED_TYPE: 'This token type cannot be a Figma variable.',
    UNSUPPORTED_UNIT: 'This unit cannot be converted to a Figma value.',
    UNSUPPORTED_VALUE: 'This value cannot be converted to a Figma value.',
  }

  /** Pull report `warnings[].code`: a short tag shown next to the server's detail. */
  private static readonly WARNING_TAG: Record<string, string> = {
    FIGMA_ALIAS_UNLINKED: 'Alias not linked',
    FIGMA_ALIAS_INVALID: 'Invalid alias',
    MODE_AXIS_CONFLICT: 'Mode conflict',
    FIGMA_MODE_UNKNOWN: 'Unknown mode',
    FIGMA_MODES_LIMITED: 'Modes kept',
  }

  static rejection(code: string | undefined, message?: string): string {
    return SyncResultText.pick(SyncResultText.REJECTION_TEXT, code, message, 'UISqueezy did not record this variable.')
  }

  static unsupported(reason: string | undefined, message?: string): string {
    return SyncResultText.pick(
      SyncResultText.UNSUPPORTED_TEXT,
      reason,
      message,
      'This token cannot be a Figma variable.',
    )
  }

  static warningTag(code: string | undefined): string {
    return (code && SyncResultText.WARNING_TAG[code]) || 'Warning'
  }

  private static pick(
    table: Record<string, string>,
    code: string | undefined,
    fallback: string | undefined,
    generic: string,
  ): string {
    return (code && table[code]) || fallback?.trim() || generic
  }
}
