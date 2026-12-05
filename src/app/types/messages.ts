// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { OrganizationSummary, PluginCapabilities, PluginSession, ProjectConfig, ProjectSummary } from './config'
import type { FigmaVariableCollectionDetail, FigmaVariableCollectionSummary } from './collections'
import type { TokenResponse, TokenModule, PartialTokenResponse } from './tokens'
import type { PullReportSummary } from '../plugin/pull-report'
import type { PushSummary } from '../plugin/push/push'
import type { PushDecisions, PushReview } from '../plugin/push/review'

// ─── Plugin → UI mesajları ────────────────────────────────────────────────────

export interface SuccessMessage {
  type: 'success'
  count: number
  /** v1 token list for the Variables screen; null when it could not be loaded after the push. */
  tokens: TokenResponse | null
  /** Push v2 outcome. */
  push?: PushSummary
}

export interface PullSuccessMessage {
  type: 'pull-success'
  count: number
  /** Pull v2 report summary (missing when the server sent no report). */
  report?: PullReportSummary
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
  organizations?: OrganizationSummary[]
  organizationId?: string
}

export interface AuthExpiredMessage {
  type: 'auth-expired'
  message: string
}

/** A sync needs the user's decisions before anything is written (conflicts, deletions, linking). */
export interface PushReviewMessage {
  type: 'push-review'
  review: PushReview
}

/** The plugin session ended (expired, revoked, signed out elsewhere); tokens are already cleared. */
export interface SessionEndedMessage {
  type: 'session-ended'
  message: string
}

export interface ProjectsSuccessMessage {
  type: 'projects-success'
  projects: ProjectSummary[]
  activeProjectId?: string
  capabilities?: PluginCapabilities | null
  organizations?: OrganizationSummary[]
  organizationId?: string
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

export interface CollectionsSuccessMessage {
  type: 'collections-success'
  projectId: string
  collections: FigmaVariableCollectionSummary[]
}

export interface CollectionDetailSuccessMessage {
  type: 'collection-detail-success'
  projectId: string
  collectionId: string
  collection: FigmaVariableCollectionDetail
}

export interface CollectionsErrorMessage {
  type: 'collections-error'
  projectId: string
  collectionId?: string
  message: string
}

export interface InitMessage {
  type: 'init'
  projectId:    string
  projectName?: string
  activeProjectId?: string
  projects?: ProjectConfig[]
  session?: PluginSession | null
  availableProjects?: ProjectSummary[]
  capabilities?: PluginCapabilities | null
  organizations?: OrganizationSummary[]
  organizationId?: string
  /** One-off note for the sign in card, e.g. after a stored project API key was removed. */
  notice?: string
}

export type UIMessage =
  | SuccessMessage
  | PullSuccessMessage
  | ModuleSuccessMessage
  | ModuleErrorMessage
  | CollectionsSuccessMessage
  | CollectionDetailSuccessMessage
  | CollectionsErrorMessage
  | ErrorMessage
  | ProgressMessage
  | AuthProgressMessage
  | AuthSuccessMessage
  | AuthExpiredMessage
  | SessionEndedMessage
  | PushReviewMessage
  | ProjectsSuccessMessage
  | CapabilitiesSuccessMessage
  | InitMessage

// ─── UI → Plugin mesajları ────────────────────────────────────────────────────

export interface SyncMessage {
  type:      'sync'
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: ProjectConfig[]
}

/** Applies the reviewed push with the user's choices. */
export interface PushApplyMessage {
  type: 'push-apply'
  projectId: string
  decisions: PushDecisions
}

export interface PushCancelMessage {
  type: 'push-cancel'
}

export interface PullMessage {
  type:      'pull'
  projectId: string
}

export interface FetchModuleMessage {
  type: 'fetch-module'
  projectId: string
  module: TokenModule
}

export interface FetchCollectionsMessage {
  type: 'fetch-collections'
  projectId: string
}

export interface FetchCollectionDetailMessage {
  type: 'fetch-collection-detail'
  projectId: string
  collectionId: string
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
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: ProjectConfig[]
}

/** Loads the projects of another organization the user belongs to (no new sign in). */
export interface SelectOrganizationMessage {
  type: 'select-organization'
  organizationId: string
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
  | PushApplyMessage
  | PushCancelMessage
  | PullMessage
  | FetchModuleMessage
  | FetchCollectionsMessage
  | FetchCollectionDetailMessage
  | StartPluginLoginMessage
  | SelectOrganizationMessage
  | PluginLogoutMessage
  | CancelMessage
  | CopyMessage
  | SaveConfigMessage
  | DisconnectMessage
  | ResizeUIMessage
