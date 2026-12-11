/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IDesignTokensNavItem } from '../types'

interface IDesignTokensSidebarProps {
  items: IDesignTokensNavItem[]
  activeKey: string | null
  onSelect: (key: string) => void
}

export function DesignTokensSidebar({ items, activeKey, onSelect }: IDesignTokensSidebarProps) {
  const firstStyleKey = items.find((item, index) => index > 0 && item.section.kind !== 'collection')?.key
  return (
    <aside
      style={{
        borderRight: '1px solid var(--line)',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
      }}
    >
      <div
        style={{
          height: 48,
          flexShrink: 0,
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          borderBottom: '1px solid var(--paper-3)',
          fontSize: 11,
          color: 'var(--mid)',
          fontWeight: 800,
          letterSpacing: '0.02em',
        }}
      >
        COLLECTIONS
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
        {items.map((item) => {
          const active = item.key === activeKey
          const isStyle = item.section.kind !== 'collection'
          return (
            <button
              type="button"
              key={item.key}
              onClick={() => onSelect(item.key)}
              style={{
                width: '100%',
                minHeight: 38,
                border: 'none',
                borderRadius: 7,
                marginTop: item.key === firstStyleKey ? 10 : 0,
                background: active ? 'var(--accent-2)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--ink-2)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '4px 10px',
                textAlign: 'left',
                fontFamily: 'inherit',
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: isStyle ? 10 : 2,
                  border: active ? 'none' : '1.5px solid var(--mid)',
                  background: active ? 'var(--accent)' : 'transparent',
                  flexShrink: 0,
                }}
              />
              <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontSize: 12,
                    fontWeight: active ? 700 : 600,
                  }}
                >
                  {item.label}
                </span>
                {item.hint && <span style={{ fontSize: 10, color: 'var(--soft)', fontWeight: 600 }}>{item.hint}</span>}
              </span>
              <span style={{ color: 'var(--soft)', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{item.count}</span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
