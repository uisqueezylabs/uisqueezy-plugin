/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useState } from 'react'
import { useI18n } from '@/i18n'
import { pullItemModuleLabel } from '@/screens/home/utils'
import { type IPullReportSection, PullReport } from '@/shared'

interface IPullReportSectionProps {
  section: IPullReportSection
  total: number
}

export function PullReportSection({ section, total }: IPullReportSectionProps) {
  const i18n = useI18n()
  const { t } = i18n
  const [open, setOpen] = useState(false)
  const accent = section.tone === 'warning' ? 'var(--warning)' : 'var(--mid)'

  return (
    <div style={{ borderTop: '1px solid var(--line)' }}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
          padding: '9px 12px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          color: 'var(--ink)',
        }}
      >
        <span style={{ width: 6, height: 6, borderRadius: 999, background: accent, marginTop: 5, flexShrink: 0 }} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: 11.5, fontWeight: 700 }}>{section.title}</span>
          <span style={{ display: 'block', marginTop: 2, fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>
            {section.description}
          </span>
        </span>
        <span style={{ fontSize: 10.5, color: 'var(--mid)', flexShrink: 0 }}>
          {open ? t('common.hide') : t('common.show')}
        </span>
      </button>
      {open && (
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: '0 12px 10px 26px',
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
          }}
        >
          {section.items.map((item) => (
            <li
              key={`${item.label}:${item.module ?? ''}`}
              style={{ display: 'flex', gap: 8, fontSize: 10.5, color: 'var(--ink-2)', minWidth: 0 }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  flex: 1,
                  minWidth: 0,
                }}
              >
                {item.label}
              </span>
              <span style={{ color: 'var(--soft)', flexShrink: 0 }}>{pullItemModuleLabel(section, item, i18n)}</span>
            </li>
          ))}
          {total > PullReport.MAX_ITEMS && (
            <li style={{ fontSize: 10.5, color: 'var(--soft)' }}>
              {t('common.andMore', { count: total - PullReport.MAX_ITEMS })}
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
