/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPushAckResult } from '@contract'
import type { IFigmaPushAckResultV3 } from '@contract/v3'
import type { IPushConflict, IPushFailure } from './conflict'

/** `recorded`: UISqueezy has the ack. `pending_*`: Figma is written, the ack is sent again later. */
export type AckState = 'recorded' | 'pending_credits' | 'pending_retry'

export interface IAckOutcome {
  state: AckState
  result?: IFigmaPushAckResult | IFigmaPushAckResultV3
}

/** Plain data for the UI (crosses postMessage). Lists are capped; counts are exact. */
export interface IPushSummary {
  created: number
  updated: number
  unchanged: number
  /** Variables removed from the file because they were deleted in UISqueezy. */
  deleted: number
  codeSyntaxUpdated: number
  conflicts: IPushConflict[]
  conflictCount: number
  failures: IPushFailure[]
  failureCount: number
  warnings: string[]
  unsupported: Array<{ name: string; message: string }>
  unsupportedCount: number
  unmapped: { tokens: number; modeValues: number }
  /** Deleted in UISqueezy and still in the file (the user kept them). */
  deletedInUISqueezy: number
  ack: AckState
  charged: boolean
  /** Tokens changed in UISqueezy after the manifest was made; the next push sends them again. */
  stale: number
  /**
   * Entries refused with OUTDATED_ACK: another device or a pull updated the links after this
   * manifest was made. Nothing is wrong with the file; a new sync records the current state.
   */
  outdated: number
  /** Other refusals, with plugin text for the code. */
  rejected: Array<{ code: string; message: string }>
}
