/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PushDefaults } from './push.defaults'

export type {
  AckState,
  IAckOutcome,
  IConflictReviewItem,
  IDeletionReviewItem,
  IPushConflict,
  IPushDecisions,
  IPushFailure,
  IPushReview,
  IPushSummary,
  ISyncDiff,
} from './interfaces'
export { PushDefaults }

export const KEEP_EVERYTHING = PushDefaults.KEEP_EVERYTHING
export const MAX_SUMMARY_ITEMS = PushDefaults.MAX_SUMMARY_ITEMS
/** The link-first text in the current language. */
export const linkFirstMessage = (): string => PushDefaults.LINK_FIRST_MESSAGE
