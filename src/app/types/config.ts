// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

export interface ProjectConfig {
  projectId:    string
  projectName?: string
}

export interface PluginSessionUser {
  id: string
  email: string
  name?: string
  image?: string
  organizationId?: string | null
}

export interface PluginSession {
  accessToken: string
  refreshToken: string
  user: PluginSessionUser
}

export type Permission = 'tokens:read' | 'tokens:edit'
export type CreditAction = 'FIGMA_PLUGIN'
export type PluginGateReason = null | 'permission_denied' | 'plan_limit' | 'insufficient_credits'

/** `GET /organizations`: the organizations the user is a member of. */
export interface OrganizationSummary {
  id: string
  name: string
}

export interface ProjectSummary {
  id: string
  name: string
  organizationId?: string | null
  isActive?: boolean
  deleted?: boolean
}

export interface PluginActionCapability {
  allowed: boolean
  reason: PluginGateReason
  cost?: number
}

export interface PluginCapabilities {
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
    readTokens: PluginActionCapability
    syncToFigma: PluginActionCapability
    pullFromFigma: PluginActionCapability
    tokenCreate: PluginActionCapability
    tokenUpdate: PluginActionCapability
    tokenDelete: PluginActionCapability
  }
}

export interface StoredConfig {
  projectId:    string
  projectName?: string
  activeProjectId?: string
  projects?: ProjectConfig[]
  session?: PluginSession | null
  availableProjects?: ProjectSummary[]
  capabilities?: PluginCapabilities | null
  /** Organization picked in the plugin; empty → the one the session was authorized for. */
  organizationId?: string
  organizations?: OrganizationSummary[]
}

export interface Config {
  projectId:    string
  projectName?: string
  activeProjectId?: string
  projects: ProjectConfig[]
  session?: PluginSession | null
  availableProjects: ProjectSummary[]
  capabilities?: PluginCapabilities | null
  organizationId?: string
  organizations?: OrganizationSummary[]
}
