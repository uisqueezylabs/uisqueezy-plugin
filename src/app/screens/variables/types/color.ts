// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IColorEntry, ITokenResponse } from '@/app/types'

export type ColorViewMode = 'list' | 'grid'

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
