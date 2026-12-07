/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type React from 'react'

interface ISectionLabelProps {
  children: React.ReactNode
  first?: boolean
}

export function SectionLabel({ children, first = false }: ISectionLabelProps) {
  return (
    <div
      style={{
        padding: '8px 16px',
        borderTop: first ? 'none' : '1px solid var(--line)',
        borderBottom: '1px solid var(--line)',
        background: 'var(--bg-muted)',
        fontSize: 10.5,
        fontWeight: 600,
        color: 'var(--mid)',
      }}
    >
      {children}
    </div>
  )
}
