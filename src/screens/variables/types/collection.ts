/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { VariableGroupKind } from '@/screens/variables/types/variable-group'
import type { TokenModule } from '@/types'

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
