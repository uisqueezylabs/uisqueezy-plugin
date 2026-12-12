/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useI18n } from '@/i18n'
import type { DesignTokenValueView } from '@/types'

interface IDesignTokenValueProps {
  value: DesignTokenValueView | undefined
  originalValue?: string
}

export function DesignTokenValue({ value, originalValue }: IDesignTokenValueProps) {
  const { t } = useI18n()
  if (!value) return <span style={{ color: 'var(--soft)' }}>-</span>
  const swatch = value.kind === 'color' ? value.css : value.kind === 'alias' ? value.css : undefined
  const title = originalValue ? t('designTokens.original', { value: value.text, original: originalValue }) : value.text
  return (
    <span
      title={title}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        minWidth: 0,
        fontFamily: 'var(--font-mono)',
        color: value.kind === 'empty' ? 'var(--soft)' : 'var(--ink-2)',
      }}
    >
      {swatch && (
        <span
          style={{
            width: 16,
            height: 16,
            borderRadius: 4,
            border: '1px solid var(--line)',
            background: swatch,
            flexShrink: 0,
          }}
        />
      )}
      {value.kind === 'alias' && (
        <span style={{ color: 'var(--accent)', fontWeight: 700, flexShrink: 0 }} title={t('designTokens.alias')}>
          →
        </span>
      )}
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value.text}</span>
    </span>
  )
}
