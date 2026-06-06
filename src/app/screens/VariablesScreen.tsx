import React, { useMemo, useState } from 'react'
import type { TokenModule, TokenResponse } from '../types'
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
  moduleCache?: Partial<Record<TokenModule, { status: 'idle' | 'loading' | 'success' | 'error'; fetchedAt?: number; error?: string }>>
  onLoadCollection?: (module: TokenModule, options?: { force?: boolean }) => void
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

  return [
    { key: 'colors',     label: 'Colors',        count: colorCount,                    color: '#6C63FF' },
    { key: 'typography', label: 'Typography',    shortLabel: 'Typogra...',             count: typographyCount(tokens), color: '#8B5CF6' },
    { key: 'radii',      label: 'Border Radius', shortLabel: 'Border Ra...',           count: tokens.radii?.length || 0, color: '#D85A30' },
    { key: 'spacing',    label: 'Spacing',       count: tokens.spacing?.length || 0,    color: '#378ADD' },
    { key: 'shadow',     label: 'Shadow',        count: tokens.shadow?.length || 0,     color: '#6b7280' },
    { key: 'size',       label: 'Size',          count: tokens.size?.length || 0,       color: '#7C3AED' },
    { key: 'breakpoint', label: 'Breakpoint',    count: tokens.breakpoint?.length || 0, color: '#0891b2' },
    { key: 'zIndices',   label: 'Z-Indices',     count: tokens.zIndices?.length || 0,   color: '#be185d' },
  ]
}

function emptyTokenResponse(): TokenResponse {
  return {
    palette: [],
    successColor: [],
    warnColor: [],
    infoColor: [],
    errorColor: [],
    typography: null,
    radii: [],
    spacing: [],
    shadow: [],
    size: [],
    breakpoint: [],
    zIndices: [],
  }
}

export function VariablesScreen({ tokens, onCopy, copiedValue, moduleCache = {}, onLoadCollection }: VariablesScreenProps) {
  const visibleTokens = tokens || emptyTokenResponse()
  const collections = useMemo(() => buildCollections(visibleTokens), [visibleTokens])
  const [activeKey, setActiveKey] = useState<CollectionKey>('colors')
  const [query, setQuery] = useState('')
  const [colorViewMode, setColorViewMode] = useState<ColorViewMode>('list')

  const activeCollection = collections.find(item => item.key === activeKey) || collections[0]
  const activeCache = activeCollection ? moduleCache[activeCollection.key] : undefined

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
          console.log('[UISqueezy UI] Collection selected:', key)
          setActiveKey(key)
          setQuery('')
          onLoadCollection?.(key)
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
          isRefreshing={activeCache?.status === 'loading'}
          lastFetchedAt={activeCache?.fetchedAt}
          error={activeCache?.error}
          onRefresh={() => onLoadCollection?.(activeCollection.key, { force: true })}
        />
        <VariablesContent activeCollection={activeCollection} tokens={visibleTokens} copiedValue={copiedValue} onCopy={onCopy} colorGroups={COLOR_GROUPS} query={query} colorViewMode={colorViewMode} />
        <VariablesFooter />
      </section>
    </div>
  )
}
