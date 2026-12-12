/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useI18n } from '@/i18n'
import { Button } from '@/ui'

interface ILinkFileBandProps {
  onLink: () => void
}

/**
 * Shown above the screens of a signed-in user whose open file is not linked to a project: the
 * screens keep showing the file's own tokens, the band offers to link it.
 */
export function LinkFileBand({ onLink }: ILinkFileBandProps) {
  const { t } = useI18n()
  return (
    <div
      role="status"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '8px 16px',
        borderBottom: '1px solid var(--line)',
        background: 'var(--warning-bg)',
        fontSize: 11.5,
        color: 'var(--ink)',
        flexShrink: 0,
      }}
    >
      <span style={{ flex: 1, minWidth: 0 }}>{t('home.local.bandText')}</span>
      <Button size="sm" variant="outline" onClick={onLink}>
        {t('home.local.bandAction')}
      </Button>
    </div>
  )
}
