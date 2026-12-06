/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type {
  IOrganizationSummary,
  IPluginCapabilities,
  IPluginSession,
  IProjectSummary,
} from '../../config'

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

/** The plugin session ended (expired, revoked, signed out elsewhere); tokens are already cleared. */
export interface ISessionEndedMessage {
  type: 'session-ended'
  message: string
}

export interface IStartPluginLoginMessage {
  type: 'start-plugin-login'
}

export interface IPluginLogoutMessage {
  type: 'plugin-logout'
}

/** Loads the projects of another organization the user belongs to (no new sign in). */
export interface ISelectOrganizationMessage {
  type: 'select-organization'
  organizationId: string
}
