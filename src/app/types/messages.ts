// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { TokenResponse } from './tokens'

// ─── Plugin → UI mesajları ────────────────────────────────────────────────────

export interface SuccessMessage {
  type: 'success'
  count: number
  tokens: TokenResponse
}

export interface PullSuccessMessage {
  type: 'pull-success'
  count: number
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
  projectId:    string
  apiKey:       string
  projectName?: string
}

export type UIMessage = SuccessMessage | PullSuccessMessage | ErrorMessage | ProgressMessage | InitMessage

// ─── UI → Plugin mesajları ────────────────────────────────────────────────────

export interface SyncMessage {
  type:      'sync'
  apiKey:    string
  projectId: string
  projectName?: string
}

export interface PullMessage {
  type:      'pull'
  apiKey:    string
  projectId: string
}

export interface CancelMessage {
  type: 'cancel'
}

export interface CopyMessage {
  type: 'copy'
  text: string
}

export interface SaveConfigMessage {
  type: 'save-config'
  apiKey: string
  projectId: string
  projectName?: string
}

export interface DisconnectMessage {
  type: 'disconnect'
}

export type PluginMessage =
  | SyncMessage
  | PullMessage
  | CancelMessage
  | CopyMessage
  | SaveConfigMessage
  | DisconnectMessage
