/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PullIcon, SyncIcon } from '@/components/icons'

const STEPS = [
  { icon: <SyncIcon />, title: 'Sync to Figma', text: 'Create or update Figma Variables from this project’s tokens.' },
  { icon: <PullIcon />, title: 'Pull from Figma', text: 'Send this file’s variable collections back to UISqueezy.' },
]

/** First-run hints, shown until the project is synced once. */
export function GettingStarted() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
      {STEPS.map((item) => (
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
