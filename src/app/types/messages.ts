// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { PluginCapabilities, PluginSession, ProjectConfig, ProjectSummary } from './config'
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

export interface AuthProgressMessage {
  type: 'auth-progress'
  message: string
}

export interface AuthSuccessMessage {
  type: 'auth-success'
  session: PluginSession
  projects: ProjectSummary[]
  activeProjectId?: string
  capabilities?: PluginCapabilities | null
}

export interface AuthExpiredMessage {
  type: 'auth-expired'
  message: string
}

export interface ProjectsSuccessMessage {
  type: 'projects-success'
  projects: ProjectSummary[]
  activeProjectId?: string
  capabilities?: PluginCapabilities | null
}

export interface CapabilitiesSuccessMessage {
  type: 'capabilities-success'
  capabilities: PluginCapabilities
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
  session?: PluginSession | null
  availableProjects?: ProjectSummary[]
  capabilities?: PluginCapabilities | null
}

export type UIMessage =
  | SuccessMessage
  | PullSuccessMessage
  | ModuleSuccessMessage
  | ModuleErrorMessage
  | ErrorMessage
  | ProgressMessage
  | AuthProgressMessage
  | AuthSuccessMessage
  | AuthExpiredMessage
  | ProjectsSuccessMessage
  | CapabilitiesSuccessMessage
  | InitMessage

// ─── UI → Plugin mesajları ────────────────────────────────────────────────────

export interface SyncMessage {
  type:      'sync'
  apiKey?:   string
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: ProjectConfig[]
}

export interface PullMessage {
  type:      'pull'
  apiKey?:   string
  projectId: string
}

export interface FetchModuleMessage {
  type: 'fetch-module'
  apiKey?: string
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
  apiKey?: string
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: ProjectConfig[]
}

export interface StartPluginLoginMessage {
  type: 'start-plugin-login'
}

export interface PluginLogoutMessage {
  type: 'plugin-logout'
}

export interface DisconnectMessage {
  type: 'disconnect'
}

export interface ResizeUIMessage {
  type: 'resize-ui'
  width: number
  height: number
  persist?: boolean
}

export type PluginMessage =
  | SyncMessage
  | PullMessage
  | FetchModuleMessage
  | StartPluginLoginMessage
  | PluginLogoutMessage
  | CancelMessage
  | CopyMessage
  | SaveConfigMessage
  | DisconnectMessage
  | ResizeUIMessage
