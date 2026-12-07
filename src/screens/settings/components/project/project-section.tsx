/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ProjectOption } from '@/screens/settings/components/project/project-option'
import { SectionLabel } from '@/screens/settings/components/section-label'
import type { IProjectSummary } from '@/types'

interface IProjectSectionProps {
  projects: IProjectSummary[]
  selectedProjectId: string
  onSelect: (projectId: string) => void
  onRemove: (projectId: string) => void
}

export function ProjectSection({ projects, selectedProjectId, onSelect, onRemove }: IProjectSectionProps) {
  return (
    <>
      <SectionLabel>Project</SectionLabel>
      {projects.length === 0 ? (
        <div style={{ padding: '12px 16px' }}>
          <div className="uq-notice">No project you can access was found for this account.</div>
        </div>
      ) : (
        <div
          role="radiogroup"
          aria-label="Project"
          style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}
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
    </>
  )
}
