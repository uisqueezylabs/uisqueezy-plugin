/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IColorEntry, ITokenResponse } from '@/types'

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
