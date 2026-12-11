/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPushManifest } from '@contract'
import type { IPushReview } from '@/shared/push'
import type { SyncStage } from '@/types'
import type { IPushFigmaApi } from './figma-api'
import type { IPendingAckStore } from './pending-ack'
import type { IPushStyleApi } from './style-api'
import type { IPushTransport } from './transport'

export interface IPushContext {
  projectId: string
  transport: IPushTransport
  figmaApi: IPushFigmaApi
  /** Text and effect styles (push v3); without it styles are left alone. */
  styleApi?: IPushStyleApi
  pendingAcks: IPendingAckStore
  onProgress?: (message: string, stage?: SyncStage) => void
}

/** A manifest checked against the file, waiting for the user's decisions (or none needed). */
export interface IPreparedPush {
  manifest: IFigmaPushManifest
  review: IPushReview
  goneVariableIds: string[]
}
