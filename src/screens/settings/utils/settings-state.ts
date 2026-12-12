/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ITranslate } from '@/i18n'
import type { ISettingsState } from '@/screens/settings/types'
import { ActionGate } from '@/shared'
import type { IConfig, IPluginCapabilities, IStatItem } from '@/types'
import { sentenceCase } from '@/utils'

export function getSettingsState(config: IConfig): ISettingsState {
  const user = config.session?.user
  const organizations = config.organizations ?? []
  const preferredOrganization = config.organizationId || user?.organizationId || ''
  const syncGate = ActionGate.forAction(config.capabilities, 'syncToFigma')

  return {
    isSignedIn: !!config.session,
    user,
    activeProject: config.availableProjects.find((project) => project.id === config.projectId),
    organizations,
    organizationId: organizations.some((org) => org.id === preferredOrganization) ? preferredOrganization : '',
    syncGate,
    canSync: !!config.projectId && syncGate.allowed,
    saveOnly: syncGate.reason === 'read_only',
  }
}

/** The config with `projectId` as the active project, or `null` when it is not available. */
export function withSelectedProject(config: IConfig, projectId: string): IConfig | null {
  const project = config.availableProjects.find((item) => item.id === projectId)
  if (!project) return null

  return {
    ...config,
    projectId: project.id,
    projectName: project.name,
    activeProjectId: project.id,
    projects: config.availableProjects.map((item) => ({
      projectId: item.id,
      projectName: item.name,
    })),
  }
}

/** Role and plan rows of the Access section; credits only on a free plan without a trial. */
export function buildAccessItems(caps: IPluginCapabilities, { t }: ITranslate): IStatItem[] {
  const plan = sentenceCase(caps.planType)
  return [
    { label: t('settings.access.role'), value: caps.role ? sentenceCase(caps.role) : t('settings.access.none') },
    { label: t('settings.access.plan'), value: caps.isTrialActive ? t('settings.access.trial', { plan }) : plan },
    ...(caps.planType === 'FREE' && !caps.isTrialActive
      ? [{ label: t('settings.access.creditsToday'), value: String(caps.credits.balance) }]
      : []),
  ]
}
