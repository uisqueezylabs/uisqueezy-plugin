/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { DesignTokenSyncState } from '@/types'

const LABELS: Record<Exclude<DesignTokenSyncState, 'unchanged'>, { text: string; title: string }> = {
  new: { text: 'New', title: 'Not in this Figma file yet. The next sync adds it.' },
  changed: { text: 'Changed', title: 'Changed in UISqueezy since the last sync. The next sync updates Figma.' },
}

interface ISyncBadgeProps {
  state: DesignTokenSyncState
}

export function SyncBadge({ state }: ISyncBadgeProps) {
  if (state === 'unchanged') return null
  const label = LABELS[state]
  return (
    <span
      title={label.title}
      style={{
        flexShrink: 0,
        borderRadius: 6,
        padding: '1px 6px',
        fontSize: 10,
        fontWeight: 700,
        background: state === 'new' ? 'var(--accent-2)' : 'var(--paper-3)',
        color: state === 'new' ? 'var(--accent)' : 'var(--mid)',
      }}
    >
      {label.text}
    </span>
  )
}
