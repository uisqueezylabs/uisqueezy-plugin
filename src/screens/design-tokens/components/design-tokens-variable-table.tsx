/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IDesignTokenVariableView } from '@/types'
import { DesignTokenValue } from './design-token-value'
import { SyncBadge } from './sync-badge'

const TYPE_LABELS: Record<IDesignTokenVariableView['type'], string> = {
  COLOR: 'Color',
  FLOAT: 'Number',
  STRING: 'String',
  BOOLEAN: 'Boolean',
}

const COLUMNS = 'minmax(0, 1.2fr) minmax(0, 1fr) 64px'

interface IDesignTokensVariableTableProps {
  variables: IDesignTokenVariableView[]
  modeId: string | null
  onCopy: (value: string) => void
  copiedValue: string | null
}

export function DesignTokensVariableTable({ variables, modeId, onCopy, copiedValue }: IDesignTokensVariableTableProps) {
  if (!variables.length) {
    return <div style={{ padding: 24, fontSize: 12, color: 'var(--soft)', textAlign: 'center' }}>No tokens found.</div>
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
          position: 'sticky',
          top: 0,
          background: 'var(--bg)',
        }}
      >
        <span>NAME</span>
        <span>VALUE</span>
        <span>TYPE</span>
      </div>
      {variables.map((variable) => (
        <button
          type="button"
          key={variable.tokenId}
          title={variable.description || `Copy ${variable.name}`}
          onClick={() => onCopy(variable.name)}
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: COLUMNS,
            gap: 10,
            alignItems: 'center',
            minHeight: 38,
            padding: '6px 14px',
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
              {variable.name}
            </span>
            <SyncBadge state={variable.syncState} />
          </span>
          <DesignTokenValue
            value={modeId ? variable.values[modeId] : undefined}
            originalValue={variable.originalValue}
          />
          <span style={{ color: 'var(--soft)', fontSize: 10, fontWeight: 700 }}>{TYPE_LABELS[variable.type]}</span>
        </button>
      ))}
    </div>
  )
}
