// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { TokenModule } from '@/app/types'
import type { VariableGroupKind } from '@/app/screens/variables/types/variable-group'

/** A token module as listed on the Tokens screen. */
export type CollectionKey = TokenModule

/** Modules shown as a single list of name/value pairs. */
export type ScaleCollectionKey = Exclude<CollectionKey, 'colors' | 'typography'>

export interface ICollectionNavItem {
  key: CollectionKey
  label: string
  shortLabel?: string
  count: number
  color: string
}

export interface IScaleCollection {
  label: string
  color: string
  kind: VariableGroupKind
}
