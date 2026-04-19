// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

// UI → Plugin mesajları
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

// Plugin → UI mesajları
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

// Token tipleri
export interface ColorEntry {
  hex: string
  number: number
  hsl: { h: number; s: number; l: number }
  name?: string
}

export interface TokenResponse {
  projectName?: string
  palette: ColorEntry[]
  successColor: ColorEntry[]
  warnColor: ColorEntry[]
  infoColor: ColorEntry[]
  errorColor: ColorEntry[]
}

// Storage
export interface StoredConfig {
  projectId: string
  apiKey: string
  baseUrl: string
  projectName?: string
}