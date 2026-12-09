/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export interface IFigmaVariableCollectionSummary {
  id: string
  figmaCollectionId: string
  name: string
  tokenCount: number
  variableCount: number
  defaultModeId: string | null
  modes: Array<{ id: string; name: string }>
  lastPulledAt: string | null
  metadata: Record<string, unknown>
  /** UISqueezy token ids linked to this collection. */
  tokenIds?: string[]
}
