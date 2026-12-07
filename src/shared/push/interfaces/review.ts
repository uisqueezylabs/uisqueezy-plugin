/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export interface IConflictReviewItem {
  tokenId: string
  name: string
  module: string
  /** Default-mode value now in Figma; "→ name" for an alias. */
  figmaValue: string | null
  /** Default-mode value UISqueezy would write. */
  uisqueezyValue: string | null
}

export interface IDeletionReviewItem {
  figmaVariableId: string
  name: string
  collectionName: string
  since: string | null
  /** Variables in the file that alias this one. */
  referencedBy: number
}

/** Plain data for the UI (crosses postMessage). */
export interface IPushReview {
  projectId: string
  conflicts: IConflictReviewItem[]
  deletions: IDeletionReviewItem[]
  needsLinking: boolean
  /** Variables in the manifest, for the summary line. */
  variableCount: number
}

export interface IPushDecisions {
  overwriteTokenIds: string[]
  deleteVariableIds: string[]
  /** Push even though unlinked v1 variables are in the file (a second set is created). */
  allowUnlinked: boolean
}
