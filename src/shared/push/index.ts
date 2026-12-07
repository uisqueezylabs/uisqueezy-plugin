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
} from './interfaces'
export { PushDefaults }

export const KEEP_EVERYTHING = PushDefaults.KEEP_EVERYTHING
export const MAX_SUMMARY_ITEMS = PushDefaults.MAX_SUMMARY_ITEMS
export const LINK_FIRST_MESSAGE = PushDefaults.LINK_FIRST_MESSAGE
