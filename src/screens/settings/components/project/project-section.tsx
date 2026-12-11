/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PageSection, SettingRow } from '@/components/page'
import { ProjectOption } from '@/screens/settings/components/project/project-option'
import type { IProjectSummary } from '@/types'

interface IProjectSectionProps {
  projects: IProjectSummary[]
  selectedProjectId: string
  onSelect: (projectId: string) => void
  onRemove: (projectId: string) => void
}

export function ProjectSection({ projects, selectedProjectId, onSelect, onRemove }: IProjectSectionProps) {
  return (
    <PageSection label="Project">
      <SettingRow title="Connected project" description="The UISqueezy project this Figma file syncs with.">
        {projects.length === 0 ? (
          <div className="uq-notice">No project you can access was found for this account.</div>
        ) : (
          <div role="radiogroup" aria-label="Project" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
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
