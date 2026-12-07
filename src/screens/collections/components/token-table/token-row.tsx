/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { TOKEN_GRID_COLUMNS } from '@/screens/collections/components/token-table/token-grid'
import { isColorValue, MODULE_LABELS } from '@/screens/collections/utils'
import type { IFigmaCollectionToken } from '@/types'

interface ITokenRowProps {
  token: IFigmaCollectionToken
}

export function TokenRow({ token }: ITokenRowProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: TOKEN_GRID_COLUMNS,
        gap: 10,
        alignItems: 'center',
        minHeight: 38,
        padding: '6px 14px',
        borderBottom: '1px solid var(--paper-2)',
        fontSize: 11,
        color: 'var(--ink-2)',
      }}
    >
      <span
        title={token.name}
        style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)' }}
      >
        {token.name}
      </span>
      <span
        style={{
          justifySelf: 'start',
          border: '1px solid var(--line)',
          borderRadius: 6,
          padding: '2px 6px',
          background: 'var(--paper-3)',
          color: 'var(--ink-2)',
          fontSize: 10,
          fontWeight: 700,
        }}
      >
        {MODULE_LABELS[token.module]}
      </span>
      <span
        title={String(token.value ?? '')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {isColorValue(token) && (
          <span
            style={{
              width: 16,
              height: 16,
              borderRadius: 4,
              border: '1px solid var(--line)',
              background: String(token.value),
              flexShrink: 0,
            }}
          />
        )}
        {token.value ?? '-'}
      </span>
      <span style={{ color: 'var(--soft)', fontSize: 10, fontWeight: 700 }}>
        {token.resolvedType || token.unit || '-'}
      </span>
    </div>
  )
}
