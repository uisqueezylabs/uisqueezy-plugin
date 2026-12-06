// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * Collection snapshot sent as `figmaCollections` in the pull payload. Mirrors
 * FigmaCollectionPayload in uisqueezy-backend/src/integrations/figma/collections/
 * figma-collections.service.ts, which the generated pull-payload.ts imports from here.
 */

export type FigmaCollectionTokenModule =
  | 'color'
  | 'typography'
  | 'spacing'
  | 'size'
  | 'radii'
  | 'shadow'
  | 'breakpoint'
  | 'zIndex'

export interface IFigmaCollectionVariablePayload {
  id?: string
  figmaVariableId?: string
  name: string
  value?: string | number | boolean | null
  module?: FigmaCollectionTokenModule
  resolvedType?: string
  scopes?: string[]
  modeId?: string
  alias?: Record<string, unknown> | null
  linkedToken?: Record<string, unknown> | null
  metadata?: Record<string, unknown> | null
}

export interface IFigmaCollectionPayload {
  id?: string
  figmaCollectionId?: string
  name: string
  defaultModeId?: string | null
  modes?: Array<{ id?: string; modeId?: string; name: string }>
  variables?: IFigmaCollectionVariablePayload[]
  metadata?: Record<string, unknown> | null
}
