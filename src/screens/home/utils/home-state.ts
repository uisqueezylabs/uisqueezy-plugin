/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ITranslate } from '@/i18n'
import type { IHomeAreas, IHomeState } from '@/screens/home/types'
import { ActionGate } from '@/shared'
import type { IConfig, IPluginCapabilities, StatusType } from '@/types'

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

export function planLabel(caps: IPluginCapabilities, { t }: ITranslate): string {
  if (caps.isTrialActive) return t('plans.trial')
  return caps.planType === 'FREE' || caps.planType === 'PRO' || caps.planType === 'TEAM'
    ? t(`plans.${caps.planType}`)
    : caps.planType
}

export interface IHomeAreasInput {
  tokenCount: number
  collectionsCount: number | null
  capabilities: IPluginCapabilities | null | undefined
  lastSynced: string | null
  formatCount: number
}

/** Summary and status lines of the Home area cards (Tokens, Figma sync, Export). */
export function buildHomeAreas(
  { tokenCount, collectionsCount, capabilities, lastSynced, formatCount }: IHomeAreasInput,
  i18n: ITranslate,
): IHomeAreas {
  const { t, tn } = i18n
  const freePlan = capabilities?.planType === 'FREE' && !capabilities.isTrialActive
  return {
    tokens: {
      description: tokenCount ? t('home.areas.tokensReady') : t('home.areas.tokensEmpty'),
      statuses: [
        { label: tn('home.areas.tokenCount', tokenCount), on: tokenCount > 0 },
        collectionsCount
          ? { label: tn('home.areas.collectionCount', collectionsCount), on: true }
          : { label: t('home.areas.noCollections'), on: false },
      ],
    },
    figma: {
      description: t('home.areas.figmaDescription'),
      statuses: [
        lastSynced
          ? { label: t('home.areas.lastSync', { time: lastSynced }), on: true }
          : { label: t('home.areas.notSynced'), on: false },
        ...(capabilities
          ? [
              freePlan
                ? {
                    label: tn('home.areas.creditsLeft', capabilities.credits.balance),
                    on: capabilities.credits.balance > 0,
                  }
                : { label: planLabel(capabilities, i18n), on: true },
            ]
          : []),
      ],
    },
    export: {
      description: t('home.areas.exportDescription'),
      statuses: [{ label: tn('home.areas.formatCount', formatCount), on: tokenCount > 0 }],
    },
  }
}
