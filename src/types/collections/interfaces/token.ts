/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { FigmaCollectionTokenModule } from './module'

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
