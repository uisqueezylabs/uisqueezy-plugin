import React, { useMemo, useState } from 'react'
import type { TokenModule, ITokenResponse } from '../types'
import { CollectionsPanel, type CollectionKey, type ICollectionNavItem } from '../components/CollectionsPanel'
import { VariablesContent } from '../components/VariablesContent'
import { VariablesHeader, type ColorViewMode } from '../components/VariablesHeader'

export const COLOR_GROUPS: { key: keyof ITokenResponse; label: string; color: string }[] = [
  { key: 'palette',      label: 'Primary', color: 'var(--accent)' },
  { key: 'successColor', label: 'Success', color: 'var(--moss)' },
  { key: 'warnColor',    label: 'Warning', color: 'var(--sun)' },
  { key: 'infoColor',    label: 'Info',    color: 'var(--moss)' },
  { key: 'errorColor',   label: 'Error',   color: 'var(--accent)' },
]

interface IVariablesScreenProps {
  tokens: ITokenResponse | null
  onCopy: (val: string) => void
  copiedValue: string | null
  moduleCache?: Partial<Record<TokenModule, { status: 'idle' | 'loading' | 'success' | 'error'; fetchedAt?: number; error?: string }>>
  onLoadCollection?: (module: TokenModule, options?: { force?: boolean }) => void
  isAuthenticated: boolean
  onSignIn?: () => void
}

function typographyCount(tokens: ITokenResponse): number {
  if (!tokens.typography) return 0
  return (
    (tokens.typography.base?.length || 0) +
    (tokens.typography.fontSizeHeading?.length || 0) +
    (tokens.typography.fontSizeBody?.length || 0) +
    (tokens.typography.letterSpacing?.length || 0) +
    (tokens.typography.lineHeight?.length || 0) +
    (tokens.typography.fontWeight?.length || 0) +
    (tokens.typography.fontFamilyList?.length || 0) +
    (tokens.typography.paragraphSpacing?.length || 0) +
    (tokens.typography.customTokens?.length || 0)
  )
}

function buildCollections(tokens: ITokenResponse): ICollectionNavItem[] {
  const semanticColorCount = COLOR_GROUPS.reduce((acc, group) => acc + ((tokens[group.key] as unknown[])?.length || 0), 0)
  const namedGroupCount = tokens.colorGroups
    ? Object.values(tokens.colorGroups).reduce((acc, arr) => acc + arr.length, 0)
    : 0
  const colorCount = semanticColorCount + namedGroupCount
  return [
    { key: 'colors',     label: 'Colors',        count: colorCount,                     color: 'var(--accent)' },
    { key: 'typography', label: 'Typography',    shortLabel: 'Typography',              count: typographyCount(tokens), color: 'var(--sun)' },
    { key: 'radii',      label: 'Border Radius', shortLabel: 'Border Radius',         count: tokens.radii?.length || 0, color: 'var(--accent)' },
    { key: 'spacing',    label: 'Spacing',       count: tokens.spacing?.length || 0,    color: 'var(--moss)' },
    { key: 'shadow',     label: 'Shadow',        count: tokens.shadow?.length || 0,     color: 'var(--mid)' },
    { key: 'size',       label: 'Size',          count: tokens.size?.length || 0,       color: 'var(--moss)' },
    { key: 'breakpoint', label: 'Breakpoint',    count: tokens.breakpoint?.length || 0, color: 'var(--moss)' },
    { key: 'zIndices',   label: 'Z-Indices',     count: tokens.zIndices?.length || 0,   color: 'var(--moss)' },
  ]
}

function emptyTokenResponse(): ITokenResponse {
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

export function VariablesScreen({
  tokens,
  onCopy,
  copiedValue,
  moduleCache = {},
  onLoadCollection,
  isAuthenticated,
  onSignIn,
}: IVariablesScreenProps) {
  const visibleTokens = tokens || emptyTokenResponse()
  const collections = useMemo(() => buildCollections(visibleTokens), [visibleTokens])
  const [activeKey, setActiveKey] = useState<CollectionKey>('colors')
  const [query, setQuery] = useState('')
  const [colorViewMode, setColorViewMode] = useState<ColorViewMode>('list')

  const activeCollection = collections.find(item => item.key === activeKey) || collections[0]
  const activeCache = activeCollection ? moduleCache[activeCollection.key] : undefined

  if (!activeCollection) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--soft)', fontSize: 12 }}>
        No variables found.
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(184px, 22%) minmax(0, 1fr)', height: '100%', minHeight: 0, background: 'var(--bg)', overflow: 'hidden' }}>
      <CollectionsPanel
        collections={collections}
        activeKey={activeCollection.key}
        onSelect={key => {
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
        <VariablesContent
          activeCollection={activeCollection}
          tokens={visibleTokens}
          copiedValue={copiedValue}
          onCopy={onCopy}
          colorGroups={COLOR_GROUPS}
          query={query}
          colorViewMode={colorViewMode}
          isAuthenticated={isAuthenticated}
          onSignIn={onSignIn}
          cacheStatus={activeCache?.status}
        />
      </section>
    </div>
  )
}
