/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type React from 'react'

export const sectionStyle: React.CSSProperties = {
  border: '1px solid var(--line)',
  borderRadius: 12,
  overflow: 'hidden',
}
export const headStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  padding: '10px 12px',
  background: 'var(--bg-muted)',
  borderBottom: '1px solid var(--line)',
}
export const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  padding: '8px 12px',
  borderTop: '1px solid var(--line)',
  cursor: 'pointer',
}
export const mono: React.CSSProperties = { fontFamily: 'var(--font-mono)' }
