import React from 'react'
import type { TokenResponse } from '../types'

export type CollectionKey =
  | 'colors'
  | 'typography'
  | 'radii'
  | 'spacing'
  | 'shadow'
  | 'size'
  | 'breakpoint'
  | 'zIndices'

export interface CollectionNavItem {
  key: CollectionKey
  label: string
  shortLabel?: string
  count: number
  color: string
}

interface CollectionsPanelProps {
  collections: CollectionNavItem[]
  activeKey: CollectionKey
  onSelect: (key: CollectionKey) => void
  colorGroups: { key: keyof TokenResponse; label: string; color: string }[]
}

function CollectionIcon({
  item,
  active,
  colorGroups,
}: {
  item: CollectionNavItem
  active: boolean
  colorGroups: { key: keyof TokenResponse; label: string; color: string }[]
}) {
  if (item.key === 'colors') {
    return (
      <span style={{ width: 14, display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center', flexShrink: 0 }}>
        {colorGroups.slice(0, 3).map(group => (
          <span key={String(group.key)} style={{ width: 5, height: 5, borderRadius: 8, background: group.color }} />
        ))}
      </span>
    )
  }

  if (item.key === 'typography') {
    return <span style={{ width: 14, color: item.color, fontSize: 12, fontWeight: 800, textAlign: 'center', flexShrink: 0 }}>A</span>
  }

  return (
    <span
      style={{
        width: 10,
        height: 10,
        borderRadius: item.key === 'radii' ? 4 : 2,
        border: active ? 'none' : `1.5px solid ${item.color}`,
        background: active ? item.color : 'transparent',
        flexShrink: 0,
      }}
    />
  )
}

export function CollectionsPanel({ collections, activeKey, onSelect, colorGroups }: CollectionsPanelProps) {
  return (
    <aside style={{ borderRight: '1px solid #e5e7eb', background: '#fafafa', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <div style={{ height: 48, flexShrink: 0, padding: '0 14px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f3f4f6' }}>
        <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 800, letterSpacing: '0.02em' }}>COLLECTIONS</span>
        <span style={{ minWidth: 22, height: 18, borderRadius: 12, background: '#f3f4f6', color: '#9ca3af', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          {collections.length}
        </span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 8px' }}>
        {collections.map(item => {
          const active = item.key === activeKey

          return (
            <button
              key={item.key}
              onClick={() => onSelect(item.key)}
              style={{
                width: '100%',
                height: 36,
                border: 'none',
                borderRadius: 7,
                background: active ? '#eeecff' : 'transparent',
                color: active ? '#4f46e5' : '#4b5563',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '0 10px',
                textAlign: 'left',
                fontFamily: 'inherit',
              }}
            >
              <CollectionIcon item={item} active={active} colorGroups={colorGroups} />
              <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, fontWeight: active ? 700 : 600 }}>
                {item.shortLabel || item.label}
              </span>
              <span style={{ color: active ? '#9f9ae8' : '#aeb7c5', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{item.count}</span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
