/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPushDecisions, IPushReview, IPushSummary, ISyncDiff } from '@/shared'

import type { IProjectConfig } from '../../config'
import type { ITokenResponse } from '../../tokens'

export interface ISuccessMessage {
  type: 'success'
  count: number
  /** v1 token list for the Variables screen; null when it could not be loaded after the push. */
  tokens: ITokenResponse | null
  /** Push v2 outcome. */
  push?: IPushSummary
}

/** A sync needs the user's decisions before anything is written (conflicts, deletions, linking). */
export interface IPushReviewMessage {
  type: 'push-review'
  review: IPushReview
}

export interface ISyncMessage {
  type: 'sync'
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: IProjectConfig[]
}

/** Applies the reviewed push with the user's choices. */
export interface IPushApplyMessage {
  type: 'push-apply'
  projectId: string
  decisions: IPushDecisions
}

export interface IPushCancelMessage {
  type: 'push-cancel'
}

/** Compares the open file with its linked project (free: nothing is written or charged). */
export interface IFetchSyncDiffMessage {
  type: 'fetch-sync-diff'
  projectId: string
}

export interface ISyncDiffSuccessMessage {
  type: 'sync-diff-success'
  projectId: string
  diff: ISyncDiff
}

export interface ISyncDiffErrorMessage {
  type: 'sync-diff-error'
  projectId: string
  message: string
}
