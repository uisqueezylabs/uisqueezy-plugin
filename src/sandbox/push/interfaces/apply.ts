/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPushAck } from '@contract'
import type { IPushConflict, IPushFailure } from '@/shared/push'
import type { SyncStage } from '@/types'
import type { IPushFigmaApi } from './figma-api'

export interface IApplyOptions {
  projectId: string
  api: IPushFigmaApi
  /** Tokens the user chose to write even though Figma changed them since the last sync. */
  overwriteTokenIds?: ReadonlySet<string>
  /** `deletedInUISqueezy` variables the user chose to remove from the file. */
  deleteVariableIds?: ReadonlySet<string>
  /** `deletedInUISqueezy` variables no longer in the file (removed by hand). */
  goneVariableIds?: ReadonlySet<string>
  onProgress?: (message: string, stage?: SyncStage) => void
}

export interface IApplyResult {
  ack: IFigmaPushAck
  created: number
  updated: number
  unchanged: number
  /** Variables removed from the file (deleted in UISqueezy) or already gone; reported as deleted. */
  deleted: number
  /** Variables whose code syntax (WEB) changed without a value change. */
  codeSyntaxUpdated: number
  conflicts: IPushConflict[]
  failures: IPushFailure[]
  /** Things that did not stop the push (a mode Figma would not add, a rename it refused). */
  warnings: string[]
}
