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
  linkFirstMessage,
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
  IPushStyleApi,
  IPushTransport,
  PendingAck,
  RequestFn,
  Rgba,
} from './interfaces'
export { FigmaStylesGateway } from './providers/figma-styles.gateway'
export { FigmaVariablesGateway, figmaPushApi } from './providers/figma-variables.gateway'
export { PushService } from './push.service'
export { PushReviewer } from './reviewers/push.reviewer'
export { figmaPendingAckStore, PendingAckStore } from './stores/pending-ack.store'
export {
  COLLECTION_ID_DATA_KEY,
  CollectionResolverV3,
  type IApplyOptionsV3,
  type IApplyResultV3,
  type IPreparedPushV3,
  ManifestApplierV3,
  PushReviewerV3,
  PushServiceV3,
  StyleWriterV3,
  SyncDiff,
  VariableWriterV3,
} from './v3'
