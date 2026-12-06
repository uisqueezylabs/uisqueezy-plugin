// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

export interface IProjectConfig {
  projectId:    string
  projectName?: string
}

export interface IPluginSessionUser {
  id: string
  email: string
  name?: string
  image?: string
  organizationId?: string | null
}

export interface IPluginSession {
  accessToken: string
  refreshToken: string
  user: IPluginSessionUser
}

export type Permission = 'tokens:read' | 'tokens:edit'
export type CreditAction = 'FIGMA_PLUGIN'
export type PluginGateReason = null | 'permission_denied' | 'plan_limit' | 'insufficient_credits'

/** `GET /organizations`: the organizations the user is a member of. */
export interface IOrganizationSummary {
  id: string
  name: string
}

export interface IProjectSummary {
  id: string
  name: string
  organizationId?: string | null
  isActive?: boolean
  deleted?: boolean
}

export interface IPluginActionCapability {
  allowed: boolean
  reason: PluginGateReason
  cost?: number
}

export interface IPluginCapabilities {
  projectId: string
  role: 'OWNER' | 'ADMIN' | 'EDITOR' | 'VIEWER' | null
  planType: 'FREE' | 'PRO' | 'TEAM'
  isTrialActive: boolean
  credits: {
    balance: number
    resetAt: string | null
  }
  /**
   * Role permissions only, independent of credits (backend 2026-12; absent on older servers):
   * read VIEWER+, write EDITOR+, manage OWNER/ADMIN.
   */
  permissions?: {
    read: boolean
    write: boolean
    manage: boolean
  }
  actions: {
    readTokens: IPluginActionCapability
    syncToFigma: IPluginActionCapability
    pullFromFigma: IPluginActionCapability
    tokenCreate: IPluginActionCapability
    tokenUpdate: IPluginActionCapability
    tokenDelete: IPluginActionCapability
  }
}

export interface IStoredConfig {
  projectId:    string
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
  projectId:    string
  projectName?: string
  activeProjectId?: string
  projects: IProjectConfig[]
  session?: IPluginSession | null
  availableProjects: IProjectSummary[]
  capabilities?: IPluginCapabilities | null
  organizationId?: string
  organizations?: IOrganizationSummary[]
}
