/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** How the open Figma file and its linked UISqueezy project differ, in variables. */
export interface ISyncDiff {
  projectId: string
  /** Variables in both whose type or a mode value differs. */
  changed: number
  /** Variables of the file that are not in the project (a pull adds them). */
  onlyInFigma: number
  /** Variables of the project that are not in the file (a sync adds them). */
  onlyInUISqueezy: number
  /** Variables in the file and in the project. */
  figmaCount: number
  uisqueezyCount: number
}
