/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n'
import type { DesignTokensTab, IDesignTokensNavItem } from '../types'

interface IDesignTokensSidebarProps {
  tab: DesignTokensTab
  items: IDesignTokensNavItem[]
  activeKey: string | null
  onSelect: (key: string) => void
}

/** Pages of the design tokens screen: All tokens by type, or the collections. */
export function DesignTokensSidebar({ tab, items, activeKey, onSelect }: IDesignTokensSidebarProps) {
  const { t } = useI18n()
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set())
  const toggle = (key: string) =>
    setClosed((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const renderItem = (item: IDesignTokensNavItem) => {
    const isGroup = !item.section
    const open = isGroup && !closed.has(item.key)
    const active = item.key === activeKey
    return (
      <div key={item.key}>
        <button
          type="button"
          aria-expanded={isGroup ? open : undefined}
          onClick={() => (isGroup ? toggle(item.key) : onSelect(item.key))}
          style={{
            width: '100%',
            minHeight: item.hint ? 38 : 30,
            border: 'none',
            borderRadius: 7,
            background: active ? 'var(--accent-2)' : 'transparent',
            color: active ? 'var(--accent)' : 'var(--ink-2)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: `4px 8px 4px ${10 + item.depth * 14}px`,
            textAlign: 'left',
            fontFamily: 'inherit',
          }}
        >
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
          {isGroup ? (
            <ChevronRight
              size={12}
              color="var(--mid)"
              aria-hidden="true"
              style={{ flexShrink: 0, transform: open ? 'rotate(-90deg)' : 'rotate(90deg)' }}
            />
          ) : (
            <span
              style={{
                flexShrink: 0,
                minWidth: 20,
                padding: '1px 6px',
                borderRadius: 999,
                background: active ? 'var(--accent)' : item.count ? 'var(--paper-3)' : 'transparent',
                border: item.count || active ? 'none' : '1px solid var(--paper-3)',
                color: active ? 'var(--bg)' : item.count ? 'var(--ink-2)' : 'var(--soft)',
                fontSize: 10,
                fontWeight: 700,
                textAlign: 'center',
              }}
            >
              {item.count}
            </span>
          )}
        </button>
        {open && item.children?.map(renderItem)}
      </div>
    )
  }

  return (
    <aside
      style={{
        borderRight: '1px solid var(--line)',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        minHeight: 0,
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
          textTransform: 'uppercase',
        }}
      >
        {tab === 'all' ? t('designTokens.allTokens') : t('designTokens.collections')}
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          padding: 8,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        {items.length ? (
          items.map(renderItem)
        ) : (
          <div style={{ padding: '10px 8px', fontSize: 11, color: 'var(--soft)' }}>
            {t('designTokens.noCollections')}
          </div>
        )}
      </div>
    </aside>
  )
}
