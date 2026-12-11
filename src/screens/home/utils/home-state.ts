/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IHomeAreas, IHomeState } from '@/screens/home/types'
import { ActionGate } from '@/shared'
import type { IConfig, IPluginCapabilities, StatusType } from '@/types'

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

export interface IHomeAreasInput {
  tokenCount: number
  collectionsCount: number | null
  capabilities: IPluginCapabilities | null | undefined
  lastSynced: string | null
  formatCount: number
}

/** Summary and status lines of the Home area cards (Tokens, Figma sync, Export). */
export function buildHomeAreas({
  tokenCount,
  collectionsCount,
  capabilities,
  lastSynced,
  formatCount,
}: IHomeAreasInput): IHomeAreas {
  const freePlan = capabilities?.planType === 'FREE' && !capabilities.isTrialActive
  return {
    tokens: {
      description: tokenCount
        ? 'Variables and styles of this project, ready to use in this file.'
        : 'No tokens yet. Pull this file’s variables or sync the project’s tokens.',
      statuses: [
        { label: tokenCount === 1 ? '1 token' : `${tokenCount} tokens`, on: tokenCount > 0 },
        collectionsCount
          ? { label: collectionsCount === 1 ? '1 collection' : `${collectionsCount} collections`, on: true }
          : { label: 'No collections yet', on: false },
      ],
    },
    figma: {
      description: 'Keep this file’s variables and the UISqueezy project in step.',
      statuses: [
        lastSynced ? { label: `Last sync ${lastSynced}`, on: true } : { label: 'Not synced yet', on: false },
        ...(capabilities
          ? [
              freePlan
                ? { label: `${capabilities.credits.balance} credits left`, on: capabilities.credits.balance > 0 }
                : { label: planLabel(capabilities), on: true },
            ]
          : []),
      ],
    },
    export: {
      description: 'Code for your platforms: CSS, Tailwind, iOS, Android and more.',
      statuses: [{ label: `${formatCount} formats`, on: tokenCount > 0 }],
    },
  }
}
