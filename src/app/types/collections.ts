// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

export type FigmaCollectionTokenModule =
  | 'color'
  | 'typography'
  | 'spacing'
  | 'size'
  | 'radii'
  | 'shadow'
  | 'breakpoint'
  | 'zIndex'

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

export interface IFigmaCollectionToken {
  id: string
  figmaVariableId: string | null
  module: FigmaCollectionTokenModule
  name: string
  tokenName: string
  value: string | null
  resolvedType: string | null
  scopes: string[]
  figmaVariableName: string | null
  sourceModeId: string | null
  alias: Record<string, unknown>
  linkedToken: Record<string, unknown>
  metadata: Record<string, unknown>
  group: string
  unit: string
  description: string
  createdAt?: string
  updatedAt?: string
}

export interface IFigmaVariableCollectionDetail extends IFigmaVariableCollectionSummary {
  customTokens: IFigmaCollectionToken[]
  items?: unknown[]
  tree?: unknown[]
  meta?: Record<string, unknown>
}
