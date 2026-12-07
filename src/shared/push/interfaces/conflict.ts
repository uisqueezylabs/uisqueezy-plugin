/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Plain conflict row shown after a push (and listed in the summary). */
export interface IPushConflict {
  tokenId: string
  name: string
  module: string
}

/** A variable that failed to write during apply. */
export interface IPushFailure {
  tokenId: string
  name: string
  error: string
}
