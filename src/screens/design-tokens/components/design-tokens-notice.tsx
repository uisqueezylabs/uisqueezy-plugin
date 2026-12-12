/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useI18n } from '@/i18n'
import type { IDesignTokensView } from '@/types'

interface IDesignTokensNoticeProps {
  view: IDesignTokensView
}

/** What the next sync cannot write, or what UISqueezy deleted and this file still has. */
export function DesignTokensNotice({ view }: IDesignTokensNoticeProps) {
  const { tn } = useI18n()
  const parts: string[] = []
  if (view.unsupported.length) {
    parts.push(tn('designTokens.unsupported', view.unsupported.length))
  }
  if (view.deletedInUISqueezy) {
    parts.push(tn('designTokens.deletedInUISqueezy', view.deletedInUISqueezy))
  }
  if (!parts.length) return null
  return (
    <div
      title={view.unsupported.map((item) => `${item.name}: ${item.message}`).join('\n')}
      style={{
        flexShrink: 0,
        padding: '7px 14px',
        borderBottom: '1px solid var(--line)',
        background: 'var(--paper-2)',
        color: 'var(--mid)',
        fontSize: 11,
        fontWeight: 600,
      }}
    >
      {parts.join(' · ')}.
    </div>
  )
}
