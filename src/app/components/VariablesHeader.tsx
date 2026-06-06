import React from 'react'
import type { CollectionNavItem } from './CollectionsPanel'

interface VariablesHeaderProps {
  activeCollection: CollectionNavItem
  total: number
}

export function VariablesHeader({ activeCollection, total }: VariablesHeaderProps) {
  return (
    <div style={{ height: 48, flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
      <span style={{ fontSize: 11, color: '#6b7280' }}>{activeCollection.label}</span>
      <span style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>{activeCollection.count} / {total} variables</span>
    </div>
  )
}
