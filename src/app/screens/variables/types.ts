// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IColorEntry, ITokenResponse, IVariableItem, TokenModule } from '@/app/types'

/** A token module as listed on the Tokens screen. */
export type CollectionKey = TokenModule

/** Modules shown as a single list of name/value pairs. */
export type ScaleCollectionKey = Exclude<CollectionKey, 'colors' | 'typography'>

export type ColorViewMode = 'list' | 'grid'

export type VariableGroupKind =
  | 'typography'
  | 'radius'
  | 'spacing'
  | 'shadow'
  | 'size'
  | 'breakpoint'
  | 'zIndices'
  | 'generic'

export interface ICollectionNavItem {
  key: CollectionKey
  label: string
  shortLabel?: string
  count: number
  color: string
}

/** A semantic color list of the token response (palette, success, warning…). */
export interface IColorGroupDefinition {
  key: keyof ITokenResponse
  label: string
  color: string
}

export interface IColorGroupView {
  key: string
  label: string
  color: string
  entries: IColorEntry[]
}

export interface IScaleCollection {
  label: string
  color: string
  kind: VariableGroupKind
}

export interface ITypographySubGroup {
  key: string
  label: string
  color: string
  items: IVariableItem[]
}
