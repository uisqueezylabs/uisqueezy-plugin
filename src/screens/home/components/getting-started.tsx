/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PullIcon, SyncIcon } from '@/components/icons'
import { useI18n } from '@/i18n'

/** First-run hints, shown until the project is synced once. */
export function GettingStarted() {
  const { t } = useI18n()
  const steps = [
    { icon: <SyncIcon />, title: t('home.actions.sync'), text: t('home.steps.syncText') },
    { icon: <PullIcon />, title: t('home.actions.pull'), text: t('home.steps.pullText') },
  ]
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
      {steps.map((item) => (
        <div key={item.title} style={{ border: '1px dashed var(--line-2)', borderRadius: 10, padding: 12 }}>
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: 7,
              border: '1px solid var(--line)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--ink)',
            }}
          >
            {item.icon}
          </span>
          <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>{item.title}</div>
          <div style={{ marginTop: 2, fontSize: 11, lineHeight: 1.5, color: 'var(--mid)' }}>{item.text}</div>
        </div>
      ))}
    </div>
  )
}
