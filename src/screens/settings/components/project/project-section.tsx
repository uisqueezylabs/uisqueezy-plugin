/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PageSection, SettingRow } from '@/components/page'
import { useI18n } from '@/i18n'
import { ProjectOption } from '@/screens/settings/components/project/project-option'
import type { IProjectSummary } from '@/types'

interface IProjectSectionProps {
  projects: IProjectSummary[]
  selectedProjectId: string
  onSelect: (projectId: string) => void
  onRemove: (projectId: string) => void
}

export function ProjectSection({ projects, selectedProjectId, onSelect, onRemove }: IProjectSectionProps) {
  const { t } = useI18n()
  return (
    <PageSection label={t('settings.project.label')}>
      <SettingRow title={t('settings.project.title')} description={t('settings.project.description')}>
        {projects.length === 0 ? (
          <div className="uq-notice">{t('settings.project.none')}</div>
        ) : (
          <div
            role="radiogroup"
            aria-label={t('settings.project.label')}
            style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
          >
            {projects.map((project) => (
              <ProjectOption
                key={project.id}
                project={project}
                active={project.id === selectedProjectId}
                onSelect={() => onSelect(project.id)}
                onRemove={() => onRemove(project.id)}
              />
            ))}
          </div>
        )}
      </SettingRow>
    </PageSection>
  )
}
