/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { FigmaCollectionTokenModule } from './module'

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
