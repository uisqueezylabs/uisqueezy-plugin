/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Avatar } from '@/components/avatar'
import { ProjectStats } from '@/screens/home/components/project/project-stats'
import { planLabel } from '@/screens/home/utils'
import type { IPluginCapabilities, IStatItem } from '@/types'

interface IProjectCardProps {
  projectName: string
  email: string | undefined
  capabilities: IPluginCapabilities | null | undefined
  isConfigured: boolean
  stats: IStatItem[]
  onChooseProject: () => void
}

export function ProjectCard({
  projectName,
  email,
  capabilities,
  isConfigured,
  stats,
  onChooseProject,
}: IProjectCardProps) {
  return (
    <section style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden' }}>
      <div
        className="uq-dots"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: 14,
          background: 'var(--bg-muted)',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <Avatar name={projectName} size={36} fontSize={15} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 10.5, color: 'var(--mid)' }}>Connected project</div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: '-0.01em',
              color: 'var(--ink)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {isConfigured ? projectName : 'No project selected'}
          </div>
          {email && (
            <div
              style={{
                fontSize: 10.5,
                color: 'var(--mid)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {email}
            </div>
          )}
        </div>
        {capabilities && (
          <span
            style={{
              flexShrink: 0,
              background: 'var(--bg)',
              border: '1px solid var(--line-2)',
              borderRadius: 999,
              padding: '2px 8px',
              fontSize: 10.5,
              fontWeight: 600,
              color: 'var(--ink-2)',
            }}
          >
            {planLabel(capabilities)}
          </span>
        )}
        {!isConfigured && (
          <button
            type="button"
            className="uq-btn uq-btn-outline"
            style={{ height: 30, flexShrink: 0 }}
            onClick={onChooseProject}
          >
            Choose project
          </button>
        )}
      </div>

      {isConfigured && <ProjectStats stats={stats} />}
    </section>
  )
}
