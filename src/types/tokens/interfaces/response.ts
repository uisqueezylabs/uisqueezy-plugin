/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type { IColorEntry } from './color'
import type { ITypographyTokens } from './typography'
import type { IVariableItem } from './variable'

export interface ITokenResponse {
  projectName?: string
  palette: IColorEntry[]
  successColor: IColorEntry[]
  warnColor: IColorEntry[]
  infoColor: IColorEntry[]
  errorColor: IColorEntry[]
  /** User-defined named color groups — magenta, lime, neutral, etc. */
  colorGroups?: Record<string, IColorEntry[]>
  typography: ITypographyTokens | null
  radii: IVariableItem[]
  spacing: IVariableItem[]
  shadow: IVariableItem[]
  size: IVariableItem[]
  breakpoint: IVariableItem[]
  zIndices: IVariableItem[]
}

export type TokenModule = 'colors' | 'typography' | 'radii' | 'spacing' | 'shadow' | 'size' | 'breakpoint' | 'zIndices'

export type PartialTokenResponse = Partial<ITokenResponse>
