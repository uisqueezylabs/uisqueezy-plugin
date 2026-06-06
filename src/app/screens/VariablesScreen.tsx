import React, { useMemo, useState } from 'react'
import type { TokenResponse } from '../types'
import { CollectionsPanel, type CollectionKey, type CollectionNavItem } from '../components/CollectionsPanel'
import { VariablesContent } from '../components/VariablesContent'
import { VariablesFooter } from '../components/VariablesFooter'
import { VariablesHeader, type ColorViewMode } from '../components/VariablesHeader'

export const COLOR_GROUPS: { key: keyof TokenResponse; label: string; color: string }[] = [
  { key: 'palette',      label: 'Primary', color: '#6C63FF' },
  { key: 'successColor', label: 'Success', color: '#16a34a' },
  { key: 'warnColor',    label: 'Warning', color: '#d97706' },
  { key: 'infoColor',    label: 'Info',    color: '#0284c7' },
  { key: 'errorColor',   label: 'Error',   color: '#dc2626' },
]

interface VariablesScreenProps {
  tokens: TokenResponse | null
  onCopy: (val: string) => void
  copiedValue: string | null
}

function typographyCount(tokens: TokenResponse): number {
  if (!tokens.typography) return 0

  return (
    2 +
    (tokens.typography.base?.length || 0) +
    (tokens.typography.fontSizeHeading?.length || 0) +
    (tokens.typography.fontSizeBody?.length || 0) +
    (tokens.typography.letterSpacing?.length || 0) +
    (tokens.typography.lineHeight?.length || 0) +
    (tokens.typography.customTokens?.length || 0)
  )
}

function buildCollections(tokens: TokenResponse): CollectionNavItem[] {
  const colorCount = COLOR_GROUPS.reduce((acc, group) => acc + ((tokens[group.key] as unknown[])?.length || 0), 0)

  const items: CollectionNavItem[] = [
    { key: 'colors',     label: 'Colors',        count: colorCount,                    color: '#6C63FF' },
    { key: 'typography', label: 'Typography',    shortLabel: 'Typogra...',             count: typographyCount(tokens), color: '#8B5CF6' },
    { key: 'radii',      label: 'Border Radius', shortLabel: 'Border Ra...',           count: tokens.radii?.length || 0, color: '#D85A30' },
    { key: 'spacing',    label: 'Spacing',       count: tokens.spacing?.length || 0,    color: '#378ADD' },
    { key: 'shadow',     label: 'Shadow',        count: tokens.shadow?.length || 0,     color: '#6b7280' },
    { key: 'size',       label: 'Size',          count: tokens.size?.length || 0,       color: '#7C3AED' },
    { key: 'breakpoint', label: 'Breakpoint',    count: tokens.breakpoint?.length || 0, color: '#0891b2' },
    { key: 'zIndices',   label: 'Z-Indices',     count: tokens.zIndices?.length || 0,   color: '#be185d' },
  ]

  return items.filter(item => item.count > 0)
}

export function VariablesScreen({ tokens, onCopy, copiedValue }: VariablesScreenProps) {
  const collections = useMemo(() => tokens ? buildCollections(tokens) : [], [tokens])
  const [activeKey, setActiveKey] = useState<CollectionKey>('colors')
  const [query, setQuery] = useState('')
  const [colorViewMode, setColorViewMode] = useState<ColorViewMode>('list')

  if (!tokens) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 8, padding: 24 }}>
        <div style={{ width: 32, height: 32, border: '2px solid #d1d5db', borderRadius: 8, opacity: 0.5 }} />
        <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>No variables yet</div>
        <div style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center', lineHeight: 1.6 }}>
          Run a sync from the Home screen to populate your design tokens.
        </div>
      </div>
    )
  }

  const activeCollection = collections.find(item => item.key === activeKey) || collections[0]

  if (!activeCollection) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 12 }}>
        No variables found.
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', height: '100%', minHeight: 0, background: '#fff', overflow: 'hidden' }}>
      <CollectionsPanel
        collections={collections}
        activeKey={activeCollection.key}
        onSelect={key => {
          setActiveKey(key)
          setQuery('')
        }}
        colorGroups={COLOR_GROUPS}
      />

      <section style={{ display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
        <VariablesHeader
          activeCollection={activeCollection}
          query={query}
          onQueryChange={setQuery}
          colorViewMode={colorViewMode}
          onColorViewModeChange={setColorViewMode}
        />
        <VariablesContent activeCollection={activeCollection} tokens={tokens} copiedValue={copiedValue} onCopy={onCopy} colorGroups={COLOR_GROUPS} query={query} colorViewMode={colorViewMode} />
        <VariablesFooter />
      </section>
    </div>
  )
}
