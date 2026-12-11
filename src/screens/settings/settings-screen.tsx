/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import {
  AccessSection,
  AccountSection,
  FileIdentitySection,
  OrganizationSection,
  ProjectSection,
  SettingsActions,
  SettingsSignIn,
} from '@/screens/settings/components'
import { buildAccessItems, getSettingsState, withSelectedProject } from '@/screens/settings/utils'
import type { IConfig } from '@/types'

interface ISettingsScreenProps {
  config: IConfig
  onSave: (c: IConfig) => void
  onSaveAndSync: (c: IConfig) => void
  onSelectProject: (projectId: string) => void
  onSelectOrganization: (organizationId: string) => void
  onRemoveProject: (projectId: string) => void
  onSignIn: () => void
  onLogout: () => void
  authMessage: string | null
  authError?: string | null
  signInNotice?: string | null
  /** Set for projects on the design tokens model. */
  onRenewFileIdentity?: () => void
}

export function SettingsScreen({
  config,
  onSave,
  onSaveAndSync,
  onSelectProject,
  onSelectOrganization,
  onRemoveProject,
  onSignIn,
  onLogout,
  authMessage,
  authError,
  signInNotice,
  onRenewFileIdentity,
}: ISettingsScreenProps) {
  const state = getSettingsState(config)

  const selectProject = (projectId: string) => {
    const next = withSelectedProject(config, projectId)
    if (!next) return
    onSave(next)
    onSelectProject(projectId)
  }

  if (!state.isSignedIn) {
    return (
      <SettingsSignIn authMessage={authMessage} authError={authError} signInNotice={signInNotice} onSignIn={onSignIn} />
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <AccountSection user={state.user} onLogout={onLogout} />
        {state.organizations.length > 1 && (
          <OrganizationSection
            organizations={state.organizations}
            organizationId={state.organizationId}
            onSelect={onSelectOrganization}
          />
        )}
        <ProjectSection
          projects={config.availableProjects}
          selectedProjectId={config.projectId}
          onSelect={selectProject}
          onRemove={onRemoveProject}
        />
        {state.activeProject && config.capabilities && <AccessSection items={buildAccessItems(config.capabilities)} />}
        {state.activeProject && onRenewFileIdentity && <FileIdentitySection onRenew={onRenewFileIdentity} />}
      </div>

      <SettingsActions
        state={state}
        hasProject={!!config.projectId}
        onSave={() => onSave(config)}
        onSaveAndSync={() => onSaveAndSync(config)}
      />
    </div>
  )
}
