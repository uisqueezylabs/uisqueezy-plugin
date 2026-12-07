/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { FolderIcon } from '@/screens/collections/components/sidebar/collections-icons'

interface IModuleNavButtonProps {
  active: boolean
  label: string
  count: number
  onClick: () => void
}

export function ModuleNavButton({ active, label, count, onClick }: IModuleNavButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: '100%',
        height: 28,
        border: 'none',
        borderRadius: 6,
        background: active ? 'var(--accent-2)' : 'transparent',
        color: active ? 'var(--accent)' : 'var(--ink-2)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '0 8px',
        textAlign: 'left',
        fontFamily: 'inherit',
      }}
    >
      <span style={{ width: 13, height: 13, flexShrink: 0, display: 'flex' }}>
        <FolderIcon color={active ? 'var(--accent)' : 'var(--soft)'} />
      </span>
      <span
        style={{
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontSize: 11,
          fontWeight: active ? 700 : 600,
        }}
      >
        {label}
      </span>
      <span style={{ color: 'var(--soft)', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{count}</span>
    </button>
  )
}
