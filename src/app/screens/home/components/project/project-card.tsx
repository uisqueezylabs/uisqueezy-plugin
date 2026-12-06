// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import type { IPluginCapabilities } from '@/app/types'
import type { IHomeStat } from '@/app/screens/home/types'
import { ProjectStats } from '@/app/screens/home/components/project/project-stats'
import { planLabel } from '@/app/screens/home/utils/home-state'
import { initial } from '@/app/utils/string'

interface IProjectCardProps {
  projectName: string
  email: string | undefined
  capabilities: IPluginCapabilities | null | undefined
  isConfigured: boolean
  stats: IHomeStat[]
  onChooseProject: () => void
}

export function ProjectCard({ projectName, email, capabilities, isConfigured, stats, onChooseProject }: IProjectCardProps) {
  return (
    <section style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden' }}>
      <div className="uq-dots" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: 'var(--bg-muted)', borderBottom: '1px solid var(--line)' }}>
        <span style={{ width: 36, height: 36, borderRadius: 9, flexShrink: 0, background: 'var(--primary)', color: 'var(--on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700 }}>
          {initial(projectName)}
        </span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 10.5, color: 'var(--mid)' }}>Connected project</div>
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {isConfigured ? projectName : 'No project selected'}
          </div>
          {email && (
            <div style={{ fontSize: 10.5, color: 'var(--mid)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{email}</div>
          )}
        </div>
        {capabilities && (
          <span style={{ flexShrink: 0, background: 'var(--bg)', border: '1px solid var(--line-2)', borderRadius: 999, padding: '2px 8px', fontSize: 10.5, fontWeight: 600, color: 'var(--ink-2)' }}>
            {planLabel(capabilities)}
          </span>
        )}
        {!isConfigured && (
          <button className="uq-btn uq-btn-outline" style={{ height: 30, flexShrink: 0 }} onClick={onChooseProject}>Choose project</button>
        )}
      </div>

      {isConfigured && <ProjectStats stats={stats} />}
    </section>
  )
}
