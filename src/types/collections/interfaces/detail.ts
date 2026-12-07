/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaVariableCollectionSummary } from './summary'
import type { IFigmaCollectionToken } from './token'

export interface IFigmaVariableCollectionDetail extends IFigmaVariableCollectionSummary {
  customTokens: IFigmaCollectionToken[]
  items?: unknown[]
  tree?: unknown[]
  meta?: Record<string, unknown>
}
