// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

export interface ColorEntry {
  hex: string
  number: number
  hsl: { h: number; s: number; l: number }
  name?: string
}

export interface VariableItem {
  name: string
  value: string
}

export interface TypographyTokens {
  fontFamilyBody:    string
  fontFamilyHeading: string
  base:              VariableItem[]
  fontSizeHeading:   VariableItem[]
  fontSizeBody:      VariableItem[]
  letterSpacing:     VariableItem[]
  lineHeight:        VariableItem[]
  fontWeight?:       VariableItem[]
  fontFamilyList?:   VariableItem[]
  paragraphSpacing?: VariableItem[]
  /** Custom typography token'ları — tokenType'a göre flatten edilmiş */
  customTokens:      VariableItem[]
}

export interface TokenResponse {
  projectName?: string
  // ─── Colors ───────────────────────────────────────────────────────────────
  palette:      ColorEntry[]
  successColor: ColorEntry[]
  warnColor:    ColorEntry[]
  infoColor:    ColorEntry[]
  errorColor:   ColorEntry[]
  /** Kullanıcı tanımlı isimli renk grupları — magenta, lime, neutral vb. */
  colorGroups?: Record<string, ColorEntry[]>
  // ─── Typography ───────────────────────────────────────────────────────────
  typography:   TypographyTokens | null
  // ─── Dimensions ───────────────────────────────────────────────────────────
  radii:        VariableItem[]
  spacing:      VariableItem[]
  shadow:       VariableItem[]
  size:         VariableItem[]
  breakpoint:   VariableItem[]
  zIndices:     VariableItem[]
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

export type PartialTokenResponse = Partial<TokenResponse>
