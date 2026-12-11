/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { Screen } from '@/types'

const SCREEN_TITLES: Record<Screen, string> = {
  home: 'Overview',
  variables: 'Tokens',
  collections: 'Collections',
  export: 'Export',
  settings: 'Settings',
}

interface IAppHeaderProps {
  screen: Screen
  projectName?: string
  tokenCount: number
}

export function AppHeader({ screen, projectName, tokenCount }: IAppHeaderProps) {
  return (
    <div
      style={{
        height: 44,
        padding: '0 16px',
        borderBottom: '1px solid var(--line)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexShrink: 0,
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, fontSize: 12, color: 'var(--mid)' }}>
        {projectName && screen !== 'settings' && (
          <>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{projectName}</span>
            <span style={{ color: 'var(--soft)' }}>/</span>
          </>
        )}
        <span style={{ fontWeight: 700, color: 'var(--ink)' }}>{SCREEN_TITLES[screen]}</span>
      </span>
      {screen === 'home' && tokenCount > 0 && (
        <span
          style={{
            border: '1px solid var(--line-2)',
            color: 'var(--ink-2)',
            fontSize: 10.5,
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: 999,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {tokenCount} synced
        </span>
      )}
    </div>
  )
}
