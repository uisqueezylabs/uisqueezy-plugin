/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useI18n } from '@/i18n'
import type { IDesignTokenStyleView } from '@/types'
import type { DesignTokensTreeRow } from '../types'
import { DesignTokensTreeGroup, treeIndent } from './design-tokens-tree-group'
import { SyncBadge } from './sync-badge'

interface IDesignTokensStyleListProps {
  rows: DesignTokensTreeRow<IDesignTokenStyleView>[]
  onToggleGroup: (key: string) => void
  onCopy: (value: string) => void
  copiedValue: string | null
}

/** Text and effect styles as a tree of their "/" groups. */
export function DesignTokensStyleList({ rows, onToggleGroup, onCopy, copiedValue }: IDesignTokensStyleListProps) {
  const { t } = useI18n()
  if (!rows.length) {
    return (
      <div style={{ padding: 24, fontSize: 12, color: 'var(--soft)', textAlign: 'center' }}>
        {t('designTokens.noStyles')}
      </div>
    )
  }
  return (
    <div>
      {rows.map((row) => {
        if (row.kind === 'group') {
          return (
            <DesignTokensTreeGroup key={`g:${row.key}`} row={row} columns="minmax(0, 1fr)" onToggle={onToggleGroup} />
          )
        }
        const style = row.item
        return (
          <button
            type="button"
            key={row.key}
            title={style.description || t('designTokens.copy', { name: style.name })}
            onClick={() => onCopy(style.name)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              minHeight: 52,
              padding: `8px 14px 8px ${treeIndent(row.depth) + 16}px`,
              border: 'none',
              borderBottom: '1px solid var(--paper-2)',
              background: copiedValue === style.name ? 'var(--accent-2)' : 'transparent',
              textAlign: 'left',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {style.kind === 'TEXT' ? (
              <span
                style={{
                  width: 44,
                  flexShrink: 0,
                  color: 'var(--ink-2)',
                  textAlign: 'center',
                  overflow: 'hidden',
                  ...style.preview,
                  fontSize: style.preview.fontSize ? `min(${style.preview.fontSize}, 22px)` : undefined,
                }}
              >
                Ag
              </span>
            ) : (
              <span
                style={{
                  width: 28,
                  height: 28,
                  margin: '0 8px',
                  borderRadius: 6,
                  background: 'var(--bg)',
                  border: '1px solid var(--paper-3)',
                  flexShrink: 0,
                  ...style.preview,
                }}
              />
            )}
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'var(--ink-2)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {row.label}
                </span>
                <SyncBadge state={style.syncState} />
              </span>
              <span
                style={{
                  fontSize: 10,
                  color: 'var(--soft)',
                  fontFamily: 'var(--font-mono)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {style.summary}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
