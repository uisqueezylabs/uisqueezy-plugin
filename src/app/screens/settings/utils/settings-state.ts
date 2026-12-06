// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IConfig, IPluginCapabilities } from '@/app/types'
import { gateAction } from '@/app/plugin/permissions'
import type { IAccessItem, ISettingsState } from '@/app/screens/settings/types'
import { sentenceCase } from '@/app/utils/string'

export function getSettingsState(config: IConfig): ISettingsState {
  const user = config.session?.user
  const organizations = config.organizations ?? []
  const preferredOrganization = config.organizationId || user?.organizationId || ''
  const syncGate = gateAction(config.capabilities, 'syncToFigma')

  return {
    isSignedIn: !!config.session,
    user,
    activeProject: config.availableProjects.find(project => project.id === config.projectId),
    organizations,
    organizationId: organizations.some(org => org.id === preferredOrganization) ? preferredOrganization : '',
    syncGate,
    canSync: !!config.projectId && syncGate.allowed,
    saveOnly: syncGate.reason === 'read_only',
  }
}

/** The config with `projectId` as the active project, or `null` when it is not available. */
export function withSelectedProject(config: IConfig, projectId: string): IConfig | null {
  const project = config.availableProjects.find(item => item.id === projectId)
  if (!project) return null

  return {
    ...config,
    projectId: project.id,
    projectName: project.name,
    activeProjectId: project.id,
    projects: config.availableProjects.map(item => ({
      projectId: item.id,
      projectName: item.name,
    })),
  }
}

/** Role and plan rows of the Access section; credits only on a free plan without a trial. */
export function buildAccessItems(caps: IPluginCapabilities): IAccessItem[] {
  const plan = sentenceCase(caps.planType)
  return [
    { label: 'Role', value: caps.role ? sentenceCase(caps.role) : 'None' },
    { label: 'Plan', value: caps.isTrialActive ? `${plan} trial` : plan },
    ...(caps.planType === 'FREE' && !caps.isTrialActive ? [{ label: 'Credits left today', value: String(caps.credits.balance) }] : []),
  ]
}
