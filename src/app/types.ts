// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

export interface SyncMessage {
  type: 'sync'
  apiKey: string
  projectId: string
  baseUrl: string
}

export interface CancelMessage {
  type: 'cancel'
}

export type PluginMessage = SyncMessage | CancelMessage

export interface SuccessMessage {
  type: 'success'
  count: number
  tokens: TokenResponse
}

export interface ErrorMessage {
  type: 'error'
  message: string
}

export interface ProgressMessage {
  type: 'progress'
  message: string
}

export interface InitMessage {
  type: 'init'
  projectId: string
  apiKey: string
  projectName?: string
}

export type UIMessage = SuccessMessage | ErrorMessage | ProgressMessage | InitMessage

// ─── Token tipleri ───────────────────────────────────────────────────────────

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

export interface StoredConfig {
  projectId: string
  apiKey: string
  baseUrl: string
  projectName?: string
}

export type Screen = 'home' | 'variables' | 'settings'
export type StatusType = 'idle' | 'syncing' | 'success' | 'error'

export interface Config {
  apiKey: string
  projectId: string
  baseUrl: string
  projectName?: string
}

export interface ColorEntry {
  hex: string
  number: number
  hsl: { h: number; s: number; l: number }
}