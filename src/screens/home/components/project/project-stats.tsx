/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IStatItem } from '@/types'

interface IProjectStatsProps {
  stats: IStatItem[]
}

export function ProjectStats({ stats }: IProjectStatsProps) {
  return (
    <dl style={{ display: 'grid', gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}>
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          style={{ padding: '11px 14px', borderLeft: i ? '1px solid var(--line)' : 'none', minWidth: 0 }}
        >
          <dt style={{ fontSize: 10.5, color: 'var(--mid)' }}>{stat.label}</dt>
          <dd
            style={{
              marginTop: 3,
              fontSize: 14,
              fontWeight: 700,
              color: 'var(--ink)',
              fontVariantNumeric: 'tabular-nums',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {stat.value ?? <span style={{ color: 'var(--soft)' }}>{stat.emptyText}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
