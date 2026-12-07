/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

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
} from '@/shared/push'
export { COLLECTION_DATA_KEYS, ManifestApplier } from './appliers'
export { VariableValueCodec } from './codecs/variable-value.codec'
export type {
  IApplyOptions,
  IApplyResult,
  IPendingAckStore,
  IPreparedPush,
  IPushContext,
  IPushFigmaApi,
  IPushTransport,
  RequestFn,
  Rgba,
} from './interfaces'
export { FigmaVariablesGateway, figmaPushApi } from './providers/figma-variables.gateway'
export { PushService } from './push.service'
export { PushReviewer } from './reviewers/push.reviewer'
export { figmaPendingAckStore, PendingAckStore } from './stores/pending-ack.store'
