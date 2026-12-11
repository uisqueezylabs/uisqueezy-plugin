/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IDesignTokensTreeGroupRow } from '../types'

/** Left padding of a tree row at the given depth. */
export const treeIndent = (depth: number) => 14 + depth * 14

interface IDesignTokensTreeGroupProps {
  row: IDesignTokensTreeGroupRow
  columns: string
  onToggle: (key: string) => void
}

/** Group row of a token tree ("color", "blue"): opens and closes the tokens under it. */
export function DesignTokensTreeGroup({ row, columns, onToggle }: IDesignTokensTreeGroupProps) {
  return (
    <button
      type="button"
      aria-expanded={row.open}
      onClick={() => onToggle(row.key)}
      style={{
        width: '100%',
        display: 'grid',
        gridTemplateColumns: columns,
        gap: 10,
        alignItems: 'center',
        minHeight: 34,
        padding: `4px 14px 4px ${treeIndent(row.depth)}px`,
        border: 'none',
        borderBottom: '1px solid var(--paper-2)',
        background: 'transparent',
        fontSize: 11,
        color: 'var(--ink-2)',
        textAlign: 'left',
        cursor: 'pointer',
        fontFamily: 'inherit',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          aria-hidden="true"
          style={{ flexShrink: 0, transform: row.open ? 'rotate(90deg)' : 'none', transition: 'transform 120ms' }}
        >
          <path d="M3.5 2 6.5 5 3.5 8" fill="none" stroke="var(--mid)" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontWeight: 700,
          }}
        >
          {row.label}
        </span>
        <span
          style={{
            flexShrink: 0,
            minWidth: 18,
            padding: '1px 5px',
            borderRadius: 999,
            border: '1px solid var(--paper-3)',
            color: 'var(--mid)',
            fontSize: 9,
            fontWeight: 700,
            textAlign: 'center',
          }}
        >
          {row.count}
        </span>
      </span>
    </button>
  )
}
