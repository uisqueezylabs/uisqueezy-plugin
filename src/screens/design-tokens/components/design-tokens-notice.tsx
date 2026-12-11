/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IDesignTokensView } from '@/types'

interface IDesignTokensNoticeProps {
  view: IDesignTokensView
}

/** What the next sync cannot write, or what UISqueezy deleted and this file still has. */
export function DesignTokensNotice({ view }: IDesignTokensNoticeProps) {
  const parts: string[] = []
  if (view.unsupported.length) {
    parts.push(
      `${view.unsupported.length} ${view.unsupported.length === 1 ? 'token has' : 'tokens have'} no Figma equivalent and ${view.unsupported.length === 1 ? 'is' : 'are'} not synced`,
    )
  }
  if (view.deletedInUISqueezy) {
    parts.push(
      `${view.deletedInUISqueezy} deleted in UISqueezy ${view.deletedInUISqueezy === 1 ? 'is' : 'are'} still in this file`,
    )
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
