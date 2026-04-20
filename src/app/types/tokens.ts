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
  fontFamilyBody: string
  fontFamilyHeading: string
  base: VariableItem[]
  fontSizeHeading: VariableItem[]
  fontSizeBody: VariableItem[]
  letterSpacing: VariableItem[]
  lineHeight: VariableItem[]
}

export interface TokenResponse {
  projectName?: string
  // Colors
  palette: ColorEntry[]
  successColor: ColorEntry[]
  warnColor: ColorEntry[]
  infoColor: ColorEntry[]
  errorColor: ColorEntry[]
  // Other tokens
  typography: TypographyTokens | null
  radii: VariableItem[]
  spacing: VariableItem[]
}