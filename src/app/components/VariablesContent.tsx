import React from 'react'
import type { ColorEntry, TokenResponse, VariableItem } from '../types'
import { ColorsGridSection } from './ColorsGridSection'
import { ColorsSection } from './ColorsSection'
import { TypographySection } from './TypographySection'
import { VariableGroup } from './VariableGroup'
import type { CollectionNavItem } from './CollectionsPanel'
import type { ColorViewMode } from './VariablesHeader'

interface VariablesContentProps {
  activeCollection: CollectionNavItem
  tokens: TokenResponse
  copiedValue: string | null
  onCopy: (val: string) => void
  colorGroups: { key: keyof TokenResponse; label: string; color: string }[]
  query: string
  colorViewMode: ColorViewMode
  isAuthenticated: boolean
  onSignIn?: () => void
  cacheStatus?: string
}

// ─── Empty states ─────────────────────────────────────────────────────────────

function EmptyStateUnauthenticated({ onSignIn }: { onSignIn?: () => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 12, padding: '0 24px', textAlign: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--paper-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <rect x="4" y="9" width="12" height="9" rx="2" stroke="var(--soft)" strokeWidth="1.5" />
          <path d="M7 9V6.5a3 3 0 0 1 6 0V9" stroke="var(--soft)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)' }}>Sign in to view tokens</span>
        <span style={{ fontSize: 11, color: 'var(--soft)', lineHeight: 1.5 }}>
          Connect your UISqueezy account to browse design tokens.
        </span>
      </div>
      {onSignIn && (
        <button
          onClick={onSignIn}
          style={{
            marginTop: 4, padding: '7px 18px', borderRadius: 8,
            background: 'var(--accent)', color: 'var(--on-primary)',
            border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
            fontFamily: 'inherit',
          }}
        >
          Sign In
        </button>
      )}
    </div>
  )
}

function EmptyStateLoading() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {[...Array(5)].map((_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 12px', borderBottom: '1px solid var(--paper-2)' }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--paper-3)', flexShrink: 0 }} />
          <div style={{ flex: 1, height: 10, borderRadius: 4, background: 'var(--paper-3)', maxWidth: `${60 + (i % 3) * 15}%` }} />
          <div style={{ width: 36, height: 10, borderRadius: 4, background: 'var(--paper-2)', flexShrink: 0 }} />
        </div>
      ))}
    </div>
  )
}

function EmptyStateNoTokens() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 10, padding: '0 24px', textAlign: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--paper-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <rect x="3" y="3" width="14" height="14" rx="3" stroke="var(--soft)" strokeWidth="1.5" strokeDasharray="3 2" />
        </svg>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)' }}>No tokens found</span>
        <span style={{ fontSize: 11, color: 'var(--soft)', lineHeight: 1.5 }}>
          Sync from UISqueezy or pull from Figma to populate this collection.
        </span>
      </div>
    </div>
  )
}

// ─── Filters ──────────────────────────────────────────────────────────────────

function matchesQuery(...values: Array<string | number | undefined>): boolean {
  const query = values[0]
  if (typeof query !== 'string' || !query) return true
  const normalized = query.toLowerCase()
  return values.slice(1).some(value => String(value || '').toLowerCase().includes(normalized))
}

function filterVariables(items: VariableItem[] | undefined, query: string): VariableItem[] {
  if (!query.trim()) return items || []
  return (items || []).filter(item => matchesQuery(query, item.name, item.value))
}

function filterColors(entries: ColorEntry[] | undefined, query: string, label: string): ColorEntry[] {
  if (!query.trim()) return entries || []
  return (entries || []).filter(entry => matchesQuery(query, label, entry.name, entry.number, entry.hex))
}

function filterTypography(tokens: TokenResponse, query: string): TokenResponse['typography'] {
  if (!tokens.typography) return null
  if (!query.trim()) return tokens.typography

  const fontFamilyItems = [
    { name: 'font-family/body', value: tokens.typography.fontFamilyBody },
    { name: 'font-family/heading', value: tokens.typography.fontFamilyHeading },
  ].filter(item => matchesQuery(query, item.name, item.value))

  return {
    ...tokens.typography,
    fontFamilyBody: fontFamilyItems.find(item => item.name === 'font-family/body')?.value || '',
    fontFamilyHeading: fontFamilyItems.find(item => item.name === 'font-family/heading')?.value || '',
    base: filterVariables(tokens.typography.base, query),
    fontSizeHeading: filterVariables(tokens.typography.fontSizeHeading, query),
    fontSizeBody: filterVariables(tokens.typography.fontSizeBody, query),
    letterSpacing: filterVariables(tokens.typography.letterSpacing, query),
    lineHeight: filterVariables(tokens.typography.lineHeight, query),
    fontWeight: filterVariables(tokens.typography.fontWeight, query),
    fontFamilyList: filterVariables(tokens.typography.fontFamilyList, query),
    paragraphSpacing: filterVariables(tokens.typography.paragraphSpacing, query),
    customTokens: filterVariables(tokens.typography.customTokens, query),
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export function VariablesContent({
  activeCollection,
  tokens,
  copiedValue,
  onCopy,
  colorGroups,
  query,
  colorViewMode,
  isAuthenticated,
  onSignIn,
  cacheStatus,
}: VariablesContentProps) {
  const renderContent = () => {
    if (!isAuthenticated) {
      return <EmptyStateUnauthenticated onSignIn={onSignIn} />
    }

    if (cacheStatus === 'loading' || (!cacheStatus && isAuthenticated)) {
      return <EmptyStateLoading />
    }

    if (activeCollection.key === 'colors') {
      const semanticGroups = colorGroups.map(group => ({
        key: String(group.key),
        label: group.label,
        color: group.color,
        entries: filterColors(tokens[group.key] as ColorEntry[], query, group.label),
      }))
      // Kullanıcı tanımlı isimli renk grupları (magenta, lime, neutral, blue vb.)
      const namedGroups = tokens.colorGroups
        ? Object.entries(tokens.colorGroups).map(([groupName, entries]) => ({
            key: `colorGroup-${groupName}`,
            label: groupName.charAt(0).toUpperCase() + groupName.slice(1),
            color: entries[Math.floor(entries.length / 2)]?.hex || 'var(--soft)',
            entries: filterColors(entries, query, groupName),
          }))
        : []
      const groups = [...semanticGroups, ...namedGroups]
      const totalColorCount = groups.reduce((acc, g) => acc + g.entries.length, 0)
      if (!totalColorCount) return <EmptyStateNoTokens />
      if (colorViewMode === 'grid') {
        return <ColorsGridSection groups={groups} copiedHex={copiedValue} onCopy={onCopy} />
      }
      return <ColorsSection groups={groups} copiedHex={copiedValue} onCopy={onCopy} />
    }

    if (activeCollection.key === 'typography') {
      if (!tokens.typography) return <EmptyStateNoTokens />
      const typography = filterTypography(tokens, query)
      return typography
        ? <TypographySection typography={typography} copiedValue={copiedValue} onCopy={onCopy} />
        : <EmptyStateNoTokens />
    }

    if (activeCollection.key === 'radii') {
      const items = filterVariables(tokens.radii, query)
      return items.length
        ? <VariableGroup label="Border Radius" color="var(--accent)" kind="radius" items={items} copiedValue={copiedValue} onCopy={onCopy} />
        : <EmptyStateNoTokens />
    }

    if (activeCollection.key === 'spacing') {
      const items = filterVariables(tokens.spacing, query)
      return items.length
        ? <VariableGroup label="Spacing" color="var(--moss)" kind="spacing" items={items} copiedValue={copiedValue} onCopy={onCopy} />
        : <EmptyStateNoTokens />
    }

    if (activeCollection.key === 'shadow') {
      const items = filterVariables(tokens.shadow, query)
      return items.length
        ? <VariableGroup label="Shadow" color="var(--mid)" kind="shadow" items={items} copiedValue={copiedValue} onCopy={onCopy} />
        : <EmptyStateNoTokens />
    }

    if (activeCollection.key === 'size') {
      const items = filterVariables(tokens.size, query)
      return items.length
        ? <VariableGroup label="Size" color="var(--moss)" kind="size" items={items} copiedValue={copiedValue} onCopy={onCopy} />
        : <EmptyStateNoTokens />
    }

    if (activeCollection.key === 'breakpoint') {
      const items = filterVariables(tokens.breakpoint, query)
      return items.length
        ? <VariableGroup label="Breakpoint" color="var(--moss)" kind="breakpoint" items={items} copiedValue={copiedValue} onCopy={onCopy} />
        : <EmptyStateNoTokens />
    }

    const items = filterVariables(tokens.zIndices, query)
    return items.length
      ? <VariableGroup label="Z-Indices" color="var(--moss)" kind="zIndices" items={items} copiedValue={copiedValue} onCopy={onCopy} />
      : <EmptyStateNoTokens />
  }

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      {renderContent()}
    </div>
  )
}
