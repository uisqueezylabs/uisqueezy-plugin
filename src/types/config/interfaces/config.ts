/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type { IPluginCapabilities } from './capabilities'
import type { IOrganizationSummary, IProjectConfig, IProjectSummary } from './project'
import type { IPluginSession } from './session'

export interface IStoredConfig {
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: IProjectConfig[]
  session?: IPluginSession | null
  availableProjects?: IProjectSummary[]
  capabilities?: IPluginCapabilities | null
  /** Organization picked in the plugin; empty → the one the session was authorized for. */
  organizationId?: string
  organizations?: IOrganizationSummary[]
}

export interface IConfig {
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects: IProjectConfig[]
  session?: IPluginSession | null
  availableProjects: IProjectSummary[]
  capabilities?: IPluginCapabilities | null
  organizationId?: string
  organizations?: IOrganizationSummary[]
}
