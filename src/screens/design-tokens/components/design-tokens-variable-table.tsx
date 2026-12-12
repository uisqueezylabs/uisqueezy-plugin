/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useI18n } from '@/i18n'
import type { IDesignTokenVariableView } from '@/types'
import type { DesignTokensTreeRow } from '../types'
import { DesignTokenValue } from './design-token-value'
import { DesignTokensTreeGroup, treeIndent } from './design-tokens-tree-group'
import { SyncBadge } from './sync-badge'

const COLUMNS = 'minmax(0, 1.2fr) minmax(0, 1fr) 64px'

interface IDesignTokensVariableTableProps {
  rows: DesignTokensTreeRow<IDesignTokenVariableView>[]
  /** Mode whose value is shown for a variable of the given collection. */
  modeOf: (collectionId: string) => string | null
  onToggleGroup: (key: string) => void
  onCopy: (value: string) => void
  copiedValue: string | null
  /** Opens the token editor (open Figma file); without it a click copies the name. */
  onEdit?: (variable: IDesignTokenVariableView) => void
}

/** Tokens as a tree of their "/" groups, like the client tables. */
export function DesignTokensVariableTable({
  rows,
  modeOf,
  onToggleGroup,
  onCopy,
  copiedValue,
  onEdit,
}: IDesignTokensVariableTableProps) {
  const { t } = useI18n()
  if (!rows.length) {
    return (
      <div style={{ padding: 24, fontSize: 12, color: 'var(--soft)', textAlign: 'center' }}>
        {t('designTokens.noTokens')}
      </div>
    )
  }
  return (
    <div style={{ minWidth: 0 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: COLUMNS,
          gap: 10,
          padding: '8px 14px',
          borderBottom: '1px solid var(--line)',
          fontSize: 10,
          fontWeight: 800,
          color: 'var(--soft)',
          letterSpacing: '0.02em',
          textTransform: 'uppercase',
          position: 'sticky',
          top: 0,
          zIndex: 1,
          background: 'var(--bg)',
        }}
      >
        <span>{t('designTokens.columns.name')}</span>
        <span>{t('designTokens.columns.value')}</span>
        <span>{t('designTokens.columns.type')}</span>
      </div>
      {rows.map((row) => {
        if (row.kind === 'group') {
          return <DesignTokensTreeGroup key={`g:${row.key}`} row={row} columns={COLUMNS} onToggle={onToggleGroup} />
        }
        const variable = row.item
        const modeId = modeOf(variable.collectionId)
        return (
          <button
            type="button"
            key={row.key}
            title={variable.description || (onEdit ? variable.name : t('designTokens.copy', { name: variable.name }))}
            onClick={() => (onEdit ? onEdit(variable) : onCopy(variable.name))}
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: COLUMNS,
              gap: 10,
              alignItems: 'center',
              minHeight: 36,
              padding: `5px 14px 5px ${treeIndent(row.depth) + 16}px`,
              border: 'none',
              borderBottom: '1px solid var(--paper-2)',
              background: copiedValue === variable.name ? 'var(--accent-2)' : 'transparent',
              fontSize: 11,
              color: 'var(--ink-2)',
              textAlign: 'left',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {row.label}
              </span>
              <SyncBadge state={variable.syncState} />
            </span>
            <DesignTokenValue
              value={modeId ? variable.values[modeId] : undefined}
              originalValue={variable.originalValue}
            />
            <span style={{ color: 'var(--soft)', fontSize: 10, fontWeight: 700 }}>
              {t(`designTokens.types.${variable.type}`)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
