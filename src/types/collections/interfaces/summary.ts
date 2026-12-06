/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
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
}
