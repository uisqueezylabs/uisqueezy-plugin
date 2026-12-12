/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Avatar } from '@/components/avatar'
import { PageFrame, PageHeader } from '@/components/page'
import { useI18n } from '@/i18n'
import {
  AccessSection,
  AccountSection,
  FileIdentitySection,
  LanguageSection,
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
  const i18n = useI18n()
  const { t } = i18n
  const state = getSettingsState(config)

  const selectProject = (projectId: string) => {
    const next = withSelectedProject(config, projectId)
    if (!next) return
    onSave(next)
    onSelectProject(projectId)
  }

  if (!state.isSignedIn) {
    return (
      <PageFrame>
        <PageHeader
          leading={<Avatar name="UISqueezy" size={40} fontSize={16} round />}
          title={t('settings.title')}
          description={t('settings.descriptionSignedOut')}
        />
        <LanguageSection />
        <SettingsSignIn
          authMessage={authMessage}
          authError={authError}
          signInNotice={signInNotice}
          onSignIn={onSignIn}
        />
      </PageFrame>
    )
  }

  return (
    <PageFrame
      footer={
        <SettingsActions
          state={state}
          hasProject={!!config.projectId}
          onSave={() => onSave(config)}
          onSaveAndSync={() => onSaveAndSync(config)}
        />
      }
    >
      <PageHeader
        leading={<Avatar name={state.user?.name || state.user?.email} size={40} fontSize={16} round />}
        title={t('settings.title')}
        description={t('settings.description')}
      />
      <AccountSection user={state.user} onLogout={onLogout} />
      <LanguageSection />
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
      {state.activeProject && config.capabilities && (
        <AccessSection items={buildAccessItems(config.capabilities, i18n)} />
      )}
      {state.activeProject && onRenewFileIdentity && <FileIdentitySection onRenew={onRenewFileIdentity} />}
    </PageFrame>
  )
}
