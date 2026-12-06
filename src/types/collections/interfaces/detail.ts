// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IFigmaVariableCollectionSummary } from './summary'
import type { IFigmaCollectionToken } from './token'

export interface IFigmaVariableCollectionDetail extends IFigmaVariableCollectionSummary {
  customTokens: IFigmaCollectionToken[]
  items?: unknown[]
  tree?: unknown[]
  meta?: Record<string, unknown>
}
