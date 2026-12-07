/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { TOKEN_GRID_COLUMNS } from '@/screens/collections/components/token-table/token-grid'

export function TokenTableSkeleton() {
  return (
    <div>
      {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((rowId, index) => (
        <div
          key={rowId}
          style={{
            display: 'grid',
            gridTemplateColumns: TOKEN_GRID_COLUMNS,
            gap: 10,
            alignItems: 'center',
            minHeight: 38,
            padding: '6px 14px',
            borderBottom: '1px solid var(--paper-2)',
          }}
        >
          <div
            style={{ height: 10, borderRadius: 4, background: 'var(--paper-3)', maxWidth: `${55 + (index % 3) * 15}%` }}
          />
          <div style={{ height: 18, width: 56, borderRadius: 6, background: 'var(--paper-3)' }} />
          <div style={{ height: 10, borderRadius: 4, background: 'var(--paper-2)', maxWidth: '60%' }} />
          <div style={{ height: 10, width: 36, borderRadius: 4, background: 'var(--paper-2)' }} />
        </div>
      ))}
    </div>
  )
}
