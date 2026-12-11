/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useI18n } from '@/i18n'
import type { Screen } from '@/types'

interface IAppHeaderProps {
  screen: Screen
  projectName?: string
}

export function AppHeader({ screen, projectName }: IAppHeaderProps) {
  const { t } = useI18n()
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
        <span style={{ fontWeight: 700, color: 'var(--ink)' }}>{t(`screens.${screen}`)}</span>
      </span>
    </div>
  )
}
