/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type React from 'react'
import { useState } from 'react'
import { useI18n } from '@/i18n'
import type { IPushNotice } from '@/screens/home/types'
import type { NoticeTone } from '@/types'

const TONE_STYLE: Record<NoticeTone, React.CSSProperties> = {
  info: {},
  warning: { borderColor: 'var(--warning)', background: 'var(--warning-bg)' },
  error: { borderColor: 'var(--error-border)', background: 'var(--error-bg)', color: 'var(--error)' },
}

export function Notice({ tone, text, items = [], total = items.length }: IPushNotice) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  return (
    <div className="uq-notice" style={{ ...TONE_STYLE[tone], flexDirection: 'column', alignItems: 'stretch', gap: 4 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <span style={{ flex: 1 }}>{text}</span>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            style={{
              background: 'none',
              border: 'none',
              color: 'inherit',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0,
              whiteSpace: 'nowrap',
            }}
          >
            {open ? t('common.hide') : t('common.show')}
          </button>
        )}
      </div>
      {open && (
        <ul style={{ margin: 0, paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 2, fontSize: 10.5 }}>
          {items.map((item) => (
            <li key={item} style={{ wordBreak: 'break-word' }}>
              {item}
            </li>
          ))}
          {total > items.length && <li style={{ listStyle: 'none', opacity: 0.7 }}>and {total - items.length} more</li>}
        </ul>
      )}
    </div>
  )
}
