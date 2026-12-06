// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import { TOKEN_GRID_COLUMNS } from '@/app/screens/collections/components/token-table/token-grid'

export function TokenTableSkeleton() {
  return (
    <div>
      {[...Array(8)].map((_, index) => (
        <div
          key={index}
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
          <div style={{ height: 10, borderRadius: 4, background: 'var(--paper-3)', maxWidth: `${55 + (index % 3) * 15}%` }} />
          <div style={{ height: 18, width: 56, borderRadius: 6, background: 'var(--paper-3)' }} />
          <div style={{ height: 10, borderRadius: 4, background: 'var(--paper-2)', maxWidth: '60%' }} />
          <div style={{ height: 10, width: 36, borderRadius: 4, background: 'var(--paper-2)' }} />
        </div>
      ))}
    </div>
  )
}
