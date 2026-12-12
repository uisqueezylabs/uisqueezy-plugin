/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export type Permission = 'tokens:read' | 'tokens:edit'
export type CreditAction = 'FIGMA_PLUGIN'
export type PluginGateReason = null | 'permission_denied' | 'plan_limit' | 'insufficient_credits'

/** Token model of a project: `design-tokens` syncs with Figma over v3, `legacy` over v2. */
export type TokenModel = 'legacy' | 'design-tokens'

export interface IPluginActionCapability {
  allowed: boolean
  reason: PluginGateReason
  cost?: number
}

export interface IPluginCapabilities {
  projectId: string
  /** Absent on servers older than the design tokens model: treat as `legacy`. */
  tokenModel?: TokenModel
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
