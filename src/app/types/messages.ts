// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { ProjectConfig } from './config'
import type { TokenResponse, TokenModule, PartialTokenResponse } from './tokens'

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

export interface ModuleSuccessMessage {
  type: 'module-success'
  module: TokenModule
  projectId: string
  tokens: PartialTokenResponse
}

export interface ModuleErrorMessage {
  type: 'module-error'
  module: TokenModule
  projectId: string
  message: string
}

export interface InitMessage {
  type: 'init'
  projectId:    string
  apiKey:       string
  projectName?: string
  activeProjectId?: string
  projects?: ProjectConfig[]
}

export type UIMessage =
  | SuccessMessage
  | PullSuccessMessage
  | ModuleSuccessMessage
  | ModuleErrorMessage
  | ErrorMessage
  | ProgressMessage
  | InitMessage

// ─── UI → Plugin mesajları ────────────────────────────────────────────────────

export interface SyncMessage {
  type:      'sync'
  apiKey:    string
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: ProjectConfig[]
}

export interface PullMessage {
  type:      'pull'
  apiKey:    string
  projectId: string
}

export interface FetchModuleMessage {
  type: 'fetch-module'
  apiKey: string
  projectId: string
  module: TokenModule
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
  activeProjectId?: string
  projects?: ProjectConfig[]
}

export interface DisconnectMessage {
  type: 'disconnect'
}

export type PluginMessage =
  | SyncMessage
  | PullMessage
  | FetchModuleMessage
  | CancelMessage
  | CopyMessage
  | SaveConfigMessage
  | DisconnectMessage
