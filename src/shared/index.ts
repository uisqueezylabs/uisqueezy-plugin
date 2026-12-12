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

export { DesignTokensViewMapper, FIGMA_FILE_SOURCE_ID, LocalManifestBuilder, TokenHealth } from './design-tokens'
export {
  DeveloperHandoff,
  EXPORT_COLOR_FORMATS,
  ExportFiles,
  ExportFormats,
  type HandoffCliGap,
  type HandoffMcpClient,
  type IHandoff,
} from './export'
export {
  outdatedAckMessage,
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
  type ISyncDiff,
  KEEP_EVERYTHING,
  linkFirstMessage,
  MAX_SUMMARY_ITEMS,
  PushDefaults,
} from './push'

export {
  type FigmaSyncVersion,
  TokenModelRoute,
} from './sync'
