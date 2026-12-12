/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type MessageKey, useI18n } from '@/i18n'
import type { DesignTokenSyncState } from '@/types'

const LABELS = {
  new: { text: 'designTokens.badgeNew', title: 'designTokens.badgeNewInfo' },
  changed: { text: 'designTokens.badgeChanged', title: 'designTokens.badgeChangedInfo' },
} as const satisfies Record<Exclude<DesignTokenSyncState, 'unchanged'>, { text: MessageKey; title: MessageKey }>

interface ISyncBadgeProps {
  state: DesignTokenSyncState
}

export function SyncBadge({ state }: ISyncBadgeProps) {
  const { t } = useI18n()
  if (state === 'unchanged') return null
  const label = LABELS[state]
  return (
    <span
      title={t(label.title)}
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
      {t(label.text)}
    </span>
  )
}
