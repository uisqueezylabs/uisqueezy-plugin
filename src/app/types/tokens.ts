// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

export interface IColorEntry {
  hex: string
  number: number
  hsl: { h: number; s: number; l: number }
  name?: string
}

export interface IVariableItem {
  name: string
  value: string
}

export interface ITypographyTokens {
  fontFamilyBody:    string
  fontFamilyHeading: string
  base:              IVariableItem[]
  fontSizeHeading:   IVariableItem[]
  fontSizeBody:      IVariableItem[]
  letterSpacing:     IVariableItem[]
  lineHeight:        IVariableItem[]
  fontWeight?:       IVariableItem[]
  fontFamilyList?:   IVariableItem[]
  paragraphSpacing?: IVariableItem[]
  /** Custom typography token'ları — tokenType'a göre flatten edilmiş */
  customTokens:      IVariableItem[]
}

export interface ITokenResponse {
  projectName?: string
  palette:      IColorEntry[]
  successColor: IColorEntry[]
  warnColor:    IColorEntry[]
  infoColor:    IColorEntry[]
  errorColor:   IColorEntry[]
  /** Kullanıcı tanımlı isimli renk grupları — magenta, lime, neutral vb. */
  colorGroups?: Record<string, IColorEntry[]>
  typography:   ITypographyTokens | null
  radii:        IVariableItem[]
  spacing:      IVariableItem[]
  shadow:       IVariableItem[]
  size:         IVariableItem[]
  breakpoint:   IVariableItem[]
  zIndices:     IVariableItem[]
}

export type TokenModule =
  | 'colors'
  | 'typography'
  | 'radii'
  | 'spacing'
  | 'shadow'
  | 'size'
  | 'breakpoint'
  | 'zIndices'

export type PartialTokenResponse = Partial<ITokenResponse>
