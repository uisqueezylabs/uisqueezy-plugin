/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IHomeState } from '@/screens/home/types'
import { ActionGate } from '@/shared'
import type { IConfig, IPluginCapabilities, IStatItem, StatusType } from '@/types'

export const PLAN_LABEL: Record<string, string> = { FREE: 'Free plan', PRO: 'Pro plan', TEAM: 'Team plan' }

/** Busy, sign-in and permission flags the Home screen renders from. */
export function getHomeState(config: IConfig, status: StatusType): IHomeState {
  const isSyncing = status === 'syncing'
  const isPulling = status === 'pulling'
  const isBusy = isSyncing || isPulling
  const isConfigured = !!config.session && !!config.projectId
  const caps = config.capabilities
  const syncGate = ActionGate.forAction(caps, 'syncToFigma')
  const pullGate = ActionGate.forAction(caps, 'pullFromFigma')

  return {
    isSyncing,
    isPulling,
    isBusy,
    isSignedIn: !!config.session,
    isConfigured,
    syncGate,
    pullGate,
    gate: ActionGate.primary(caps),
    disableSync: isBusy || !isConfigured || !syncGate.allowed,
    disablePull: isBusy || !isConfigured || !pullGate.allowed,
    projectName: config.projectName || (config.projectId ? config.projectId.slice(0, 8) : ''),
  }
}

export function planLabel(caps: IPluginCapabilities): string {
  return caps.isTrialActive ? 'Trial' : (PLAN_LABEL[caps.planType] ?? caps.planType)
}

export interface IProjectStatsInput {
  tokenCount: number
  collectionsCount: number | null
  capabilities: IPluginCapabilities | null | undefined
  lastSynced: string | null
}

/** Collections show once known; credits only on a free plan without a trial. */
export function buildProjectStats({
  tokenCount,
  collectionsCount,
  capabilities,
  lastSynced,
}: IProjectStatsInput): IStatItem[] {
  return [
    { label: 'Variables', value: tokenCount > 0 ? tokenCount : null, emptyText: 'Not synced' },
    ...(collectionsCount ? [{ label: 'Collections', value: collectionsCount }] : []),
    ...(capabilities?.planType === 'FREE' && !capabilities.isTrialActive
      ? [{ label: 'Credits left', value: capabilities.credits.balance }]
      : []),
    { label: 'Last sync', value: lastSynced, emptyText: 'Not yet' },
  ]
}
