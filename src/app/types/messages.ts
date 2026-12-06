// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IOrganizationSummary, IPluginCapabilities, IPluginSession, IProjectConfig, IProjectSummary } from './config'
import type { IFigmaVariableCollectionDetail, IFigmaVariableCollectionSummary } from './collections'
import type { ITokenResponse, TokenModule, PartialTokenResponse } from './tokens'
import type { IPullReportSummary } from '../plugin/pull-report'
import type { IPushSummary } from '../plugin/push/push'
import type { IPushDecisions, IPushReview } from '../plugin/push/review'

export interface ISuccessMessage {
  type: 'success'
  count: number
  /** v1 token list for the Variables screen; null when it could not be loaded after the push. */
  tokens: ITokenResponse | null
  /** Push v2 outcome. */
  push?: IPushSummary
}

export interface IPullSuccessMessage {
  type: 'pull-success'
  count: number
  /** Pull v2 report summary (missing when the server sent no report). */
  report?: IPullReportSummary
}

export interface IErrorMessage {
  type: 'error'
  message: string
}

export interface IProgressMessage {
  type: 'progress'
  message: string
}

export interface IAuthProgressMessage {
  type: 'auth-progress'
  message: string
}

export interface IAuthSuccessMessage {
  type: 'auth-success'
  session: IPluginSession
  projects: IProjectSummary[]
  activeProjectId?: string
  capabilities?: IPluginCapabilities | null
  organizations?: IOrganizationSummary[]
  organizationId?: string
}

export interface IAuthExpiredMessage {
  type: 'auth-expired'
  message: string
}

/** A sync needs the user's decisions before anything is written (conflicts, deletions, linking). */
export interface IPushReviewMessage {
  type: 'push-review'
  review: IPushReview
}

/** The plugin session ended (expired, revoked, signed out elsewhere); tokens are already cleared. */
export interface ISessionEndedMessage {
  type: 'session-ended'
  message: string
}

export interface IProjectsSuccessMessage {
  type: 'projects-success'
  projects: IProjectSummary[]
  activeProjectId?: string
  capabilities?: IPluginCapabilities | null
  organizations?: IOrganizationSummary[]
  organizationId?: string
}

export interface ICapabilitiesSuccessMessage {
  type: 'capabilities-success'
  capabilities: IPluginCapabilities
}

export interface IModuleSuccessMessage {
  type: 'module-success'
  module: TokenModule
  projectId: string
  tokens: PartialTokenResponse
}

export interface IModuleErrorMessage {
  type: 'module-error'
  module: TokenModule
  projectId: string
  message: string
}

export interface ICollectionsSuccessMessage {
  type: 'collections-success'
  projectId: string
  collections: IFigmaVariableCollectionSummary[]
}

export interface ICollectionDetailSuccessMessage {
  type: 'collection-detail-success'
  projectId: string
  collectionId: string
  collection: IFigmaVariableCollectionDetail
}

export interface ICollectionsErrorMessage {
  type: 'collections-error'
  projectId: string
  collectionId?: string
  message: string
}

export interface IInitMessage {
  type: 'init'
  projectId:    string
  projectName?: string
  activeProjectId?: string
  projects?: IProjectConfig[]
  session?: IPluginSession | null
  availableProjects?: IProjectSummary[]
  capabilities?: IPluginCapabilities | null
  organizations?: IOrganizationSummary[]
  organizationId?: string
  /** One-off note for the sign in card, e.g. after a stored project API key was removed. */
  notice?: string
}

export type UIMessage =
  | ISuccessMessage
  | IPullSuccessMessage
  | IModuleSuccessMessage
  | IModuleErrorMessage
  | ICollectionsSuccessMessage
  | ICollectionDetailSuccessMessage
  | ICollectionsErrorMessage
  | IErrorMessage
  | IProgressMessage
  | IAuthProgressMessage
  | IAuthSuccessMessage
  | IAuthExpiredMessage
  | ISessionEndedMessage
  | IPushReviewMessage
  | IProjectsSuccessMessage
  | ICapabilitiesSuccessMessage
  | IInitMessage

export interface ISyncMessage {
  type:      'sync'
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: IProjectConfig[]
}

/** Applies the reviewed push with the user's choices. */
export interface IPushApplyMessage {
  type: 'push-apply'
  projectId: string
  decisions: IPushDecisions
}

export interface IPushCancelMessage {
  type: 'push-cancel'
}

export interface IPullMessage {
  type:      'pull'
  projectId: string
}

export interface IFetchModuleMessage {
  type: 'fetch-module'
  projectId: string
  module: TokenModule
}

export interface IFetchCollectionsMessage {
  type: 'fetch-collections'
  projectId: string
}

export interface IFetchCollectionDetailMessage {
  type: 'fetch-collection-detail'
  projectId: string
  collectionId: string
}

export interface ICancelMessage {
  type: 'cancel'
}

export interface ICopyMessage {
  type: 'copy'
  text: string
}

export interface ISaveConfigMessage {
  type: 'save-config'
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: IProjectConfig[]
}

/** Loads the projects of another organization the user belongs to (no new sign in). */
export interface ISelectOrganizationMessage {
  type: 'select-organization'
  organizationId: string
}

export interface IStartPluginLoginMessage {
  type: 'start-plugin-login'
}

export interface IPluginLogoutMessage {
  type: 'plugin-logout'
}

export interface IDisconnectMessage {
  type: 'disconnect'
}

export interface IResizeUIMessage {
  type: 'resize-ui'
  width: number
  height: number
  persist?: boolean
}

export type PluginMessage =
  | ISyncMessage
  | IPushApplyMessage
  | IPushCancelMessage
  | IPullMessage
  | IFetchModuleMessage
  | IFetchCollectionsMessage
  | IFetchCollectionDetailMessage
  | IStartPluginLoginMessage
  | ISelectOrganizationMessage
  | IPluginLogoutMessage
  | ICancelMessage
  | ICopyMessage
  | ISaveConfigMessage
  | IDisconnectMessage
  | IResizeUIMessage
