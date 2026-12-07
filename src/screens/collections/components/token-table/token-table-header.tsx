/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { TOKEN_GRID_COLUMNS } from '@/screens/collections/components/token-table/token-grid'

export function TokenTableHeader() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: TOKEN_GRID_COLUMNS,
        gap: 10,
        padding: '9px 14px',
        borderBottom: '1px solid var(--line)',
        color: 'var(--ink)',
        fontSize: 11,
        fontWeight: 800,
        background: 'var(--paper)',
      }}
    >
      <span>Name</span>
      <span>Module</span>
      <span>Value</span>
      <span>Type</span>
    </div>
  )
}
