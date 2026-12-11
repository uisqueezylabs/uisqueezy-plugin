/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/**
 * UI-safe sync surface: types and pure helpers only.
 * Must not import sandbox (`figma`, storage, network) or `@/api`.
 */

export { DesignTokensViewMapper, TokenHealth } from './design-tokens'
export { EXPORT_COLOR_FORMATS, ExportFiles, ExportFormats } from './export'
export {
  OUTDATED_ACK_MESSAGE,
  rejectionText,
  SyncResultText,
  unsupportedText,
  warningTag,
} from './messages'

export { ActionGate, type GatedAction, type GateReason, type IActionGate } from './permissions'

export {
  type IPullReport,
  type IPullReportItem,
  type IPullReportSection,
  type IPullReportSummary,
  type IPullResponse,
  type IPullResponseV3,
  type IPullTokenRef,
  type IPullV3ReportLists,
  type IPullV3SentItem,
  PullReport,
  PullReportV3,
} from './pull'

export {
  type AckState,
  type IAckOutcome,
  type IConflictReviewItem,
  type IDeletionReviewItem,
  type IPushConflict,
  type IPushDecisions,
  type IPushFailure,
  type IPushReview,
  type IPushSummary,
  KEEP_EVERYTHING,
  LINK_FIRST_MESSAGE,
  MAX_SUMMARY_ITEMS,
  PushDefaults,
} from './push'

export {
  type FigmaSyncVersion,
  TokenModelRoute,
} from './sync'
