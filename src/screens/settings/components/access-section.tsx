/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { SectionLabel } from '@/screens/settings/components/section-label'
import type { IStatItem } from '@/types'

interface IAccessSectionProps {
  items: IStatItem[]
}

export function AccessSection({ items }: IAccessSectionProps) {
  return (
    <>
      <SectionLabel>Access</SectionLabel>
      <dl>
        {items.map((item, i) => (
          <div
            key={item.label}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              padding: '9px 16px',
              borderTop: i ? '1px solid var(--line)' : 'none',
            }}
          >
            <dt style={{ fontSize: 11.5, color: 'var(--mid)' }}>{item.label}</dt>
            <dd style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}
