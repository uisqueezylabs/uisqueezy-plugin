/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type {
  IOrganizationSummary,
  IPluginCapabilities,
  IPluginSession,
  IProjectConfig,
  IProjectSummary,
} from '../../config'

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

export interface IInitMessage {
  type: 'init'
  projectId: string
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

export interface ISaveConfigMessage {
  type: 'save-config'
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: IProjectConfig[]
}
