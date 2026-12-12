/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { EditorKind } from '@/types/dev-mode'
import type { Locale } from '@/types/ui'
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
  /** Language saved in Settings; missing → the UI follows the browser language. */
  locale?: Locale | null
  /** `dev`: Figma Dev Mode, read only (missing → Figma design). */
  editor?: EditorKind
}

export interface ISaveConfigMessage {
  type: 'save-config'
  projectId: string
  projectName?: string
  activeProjectId?: string
  projects?: IProjectConfig[]
}

/** Creates an empty design tokens project for the open file and links the file to it. */
export interface ICreateProjectMessage {
  type: 'create-project'
  name: string
}

export interface ICreateProjectSuccessMessage {
  type: 'create-project-success'
  projectId: string
  projectName: string
}

export interface ICreateProjectErrorMessage {
  type: 'create-project-error'
  message: string
}
