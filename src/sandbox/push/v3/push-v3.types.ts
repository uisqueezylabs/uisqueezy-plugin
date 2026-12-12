/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IFigmaPushAckV3, IFigmaPushManifestV3, IPushCollectionV3 } from '@contract/v3'
import type { IPushConflict, IPushFailure, IPushReview } from '@/shared/push'
import type { SyncStage } from '@/types'
import type { IPushFigmaApi } from '../interfaces'
import type { IPushStyleApi } from '../interfaces/style-api'

export interface IPreparedPushV3 {
  manifest: IFigmaPushManifestV3
  review: IPushReview
  goneVariableIds: string[]
  goneStyleIds: string[]
  fileKey: string | null
}

export interface IApplyOptionsV3 {
  projectId: string
  api: IPushFigmaApi
  fileKey: string | null
  overwriteTokenIds?: ReadonlySet<string>
  deleteVariableIds?: ReadonlySet<string>
  goneVariableIds?: ReadonlySet<string>
  /** Without it styles are not written and the ack carries no `styleResults`. */
  styles?: IPushStyleApi
  /** `deletedStylesInUISqueezy` styles (Figma ids) the user chose to remove. */
  deleteStyleIds?: ReadonlySet<string>
  /** `deletedStylesInUISqueezy` styles no longer in the file. */
  goneStyleIds?: ReadonlySet<string>
  onProgress?: (message: string, stage?: SyncStage) => void
}

export interface IApplyResultV3 {
  ack: IFigmaPushAckV3
  created: number
  updated: number
  unchanged: number
  deleted: number
  codeSyntaxUpdated: number
  conflicts: IPushConflict[]
  failures: IPushFailure[]
  warnings: string[]
}

export interface IResolvedCollectionV3 {
  manifest: IPushCollectionV3
  collection: VariableCollection
  /** design tokens mode id → Figma mode id; missing when Figma refused to add the mode. */
  modeIds: Map<string, string>
}
