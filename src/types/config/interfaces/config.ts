/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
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
  /**
   * The project the user last worked in. Files are linked one by one (FileLink); this only links
   * a file that was already synced before links were kept per file.
   */
  lastProjectId?: string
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
