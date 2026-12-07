/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

interface ISelectAllButtonProps {
  total: number
  selected: number
  label: string
  onChange: (all: boolean) => void
}

export function SelectAllButton({ total, selected, label, onChange }: ISelectAllButtonProps) {
  const all = selected === total
  return (
    <button
      type="button"
      onClick={() => onChange(!all)}
      style={{
        background: 'none',
        border: 'none',
        color: 'var(--ink)',
        fontSize: 11,
        fontWeight: 700,
        cursor: 'pointer',
        padding: 0,
        whiteSpace: 'nowrap',
      }}
    >
      {all ? 'Clear all' : label}
    </button>
  )
}
