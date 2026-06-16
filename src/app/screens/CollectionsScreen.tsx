import React, { useMemo, useState } from 'react'
import type {
  FigmaCollectionToken,
  FigmaCollectionTokenModule,
  FigmaVariableCollectionDetail,
  FigmaVariableCollectionSummary,
} from '../types'

interface CollectionsScreenProps {
  collections: FigmaVariableCollectionSummary[]
  selectedCollectionId: string | null
  detail: FigmaVariableCollectionDetail | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  onSignIn?: () => void
  onRefresh: () => void
  onSelectCollection: (collectionId: string) => void
}

const MODULE_LABELS: Record<FigmaCollectionTokenModule, string> = {
  color: 'Color',
  typography: 'Typography',
  spacing: 'Spacing',
  size: 'Size',
  radii: 'Radii',
  shadow: 'Shadow',
  breakpoint: 'Breakpoint',
  zIndex: 'Z-Index',
}

const MODULE_ORDER: FigmaCollectionTokenModule[] = [
  'color',
  'typography',
  'spacing',
  'size',
  'radii',
  'shadow',
  'breakpoint',
  'zIndex',
]

function FolderIcon({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 4.8c0-.72.58-1.3 1.3-1.3h2.45c.34 0 .66.14.9.38l.75.75c.24.24.56.37.9.37h4.3c.72 0 1.3.58 1.3 1.3v5.4c0 .72-.58 1.3-1.3 1.3H3.8c-.72 0-1.3-.58-1.3-1.3z"
        stroke={color}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DatabaseIcon({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <ellipse cx="8" cy="3.5" rx="5.5" ry="2" stroke={color} strokeWidth="1.3" />
      <path d="M2.5 3.5v4c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2v-4" stroke={color} strokeWidth="1.3" />
      <path d="M2.5 7.5v4c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2v-4" stroke={color} strokeWidth="1.3" />
    </svg>
  )
}

function ModuleNavButton({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean
  label: string
  count: number
  onClick: () => void
}) {
  return (
    <button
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
      <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11, fontWeight: active ? 700 : 600 }}>{label}</span>
      <span style={{ color: 'var(--soft)', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{count}</span>
    </button>
  )
}

function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, maxWidth: 260 }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--paper-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--soft)' }}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <ellipse cx="10" cy="4.5" rx="6.5" ry="2.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M3.5 4.5v5c0 1.38 2.91 2.5 6.5 2.5s6.5-1.12 6.5-2.5v-5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M3.5 9.5v5c0 1.38 2.91 2.5 6.5 2.5s6.5-1.12 6.5-2.5v-5" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)' }}>{title}</span>
        <span style={{ fontSize: 11, color: 'var(--soft)', lineHeight: 1.5 }}>{description}</span>
        {actionLabel && onAction && (
          <button
            onClick={onAction}
            style={{ marginTop: 4, border: 'none', borderRadius: 8, background: 'var(--accent)', color: '#fff', padding: '7px 18px', fontSize: 12, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer' }}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  )
}

function CollectionsLoadingSkeleton() {
  return (
    <div>
      {[...Array(8)].map((_, index) => (
        <div
          key={index}
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(180px, 1.2fr) 92px minmax(120px, 0.8fr) 74px',
            gap: 10,
            alignItems: 'center',
            minHeight: 38,
            padding: '6px 14px',
            borderBottom: '1px solid var(--paper-2)',
          }}
        >
          <div style={{ height: 10, borderRadius: 4, background: 'var(--paper-3)', maxWidth: `${55 + (index % 3) * 15}%` }} />
          <div style={{ height: 18, width: 56, borderRadius: 6, background: 'var(--paper-3)' }} />
          <div style={{ height: 10, borderRadius: 4, background: 'var(--paper-2)', maxWidth: '60%' }} />
          <div style={{ height: 10, width: 36, borderRadius: 4, background: 'var(--paper-2)' }} />
        </div>
      ))}
    </div>
  )
}

function formatDate(value: string | null | undefined): string {
  if (!value) return 'Not pulled'
  return `Pulled ${new Date(value).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })}`
}

function isColorValue(token: FigmaCollectionToken): boolean {
  return token.module === 'color' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(String(token.value ?? ''))
}

function tokenMatchesQuery(token: FigmaCollectionToken, query: string): boolean {
  if (!query.trim()) return true
  const normalized = query.toLowerCase()
  return [
    token.name,
    token.tokenName,
    token.value ?? '',
    token.resolvedType ?? '',
    MODULE_LABELS[token.module],
  ].some(value => String(value).toLowerCase().includes(normalized))
}

export function CollectionsScreen({
  collections,
  selectedCollectionId,
  detail,
  isAuthenticated,
  isLoading,
  error,
  onSignIn,
  onRefresh,
  onSelectCollection,
}: CollectionsScreenProps) {
  const [selectedModule, setSelectedModule] = useState<FigmaCollectionTokenModule | 'all'>('all')
  const [query, setQuery] = useState('')

  const tokens = detail?.customTokens ?? []
  const moduleCounts = useMemo(() => {
    const counts = new Map<FigmaCollectionTokenModule, number>()
    for (const token of tokens) counts.set(token.module, (counts.get(token.module) ?? 0) + 1)
    return counts
  }, [tokens])

  const filteredTokens = tokens.filter(token =>
    (selectedModule === 'all' || token.module === selectedModule) &&
    tokenMatchesQuery(token, query)
  )

  if (!isAuthenticated) {
    return (
      <EmptyState
        title="Sign in to view collections"
        description="Figma collections are available for connected UISqueezy accounts."
        actionLabel="Sign In"
        onAction={onSignIn}
      />
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(190px, 24%) minmax(0, 1fr)', height: '100%', minHeight: 0, background: 'var(--bg)', overflow: 'hidden' }}>
      <aside style={{ borderRight: '1px solid var(--line)', background: 'var(--bg)', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={{ height: 48, flexShrink: 0, padding: '0 14px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--paper-3)' }}>
          <span style={{ fontSize: 11, color: 'var(--mid)', fontWeight: 800, letterSpacing: '0.02em' }}>COLLECTIONS</span>
          <span style={{ minWidth: 22, height: 18, borderRadius: 12, background: 'var(--paper-3)', color: 'var(--soft)', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{collections.length}</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
          {collections.map(collection => {
            const active = collection.id === selectedCollectionId
            const showModules = active && !!detail && moduleCounts.size > 0
            return (
              <div key={collection.id} style={{ marginBottom: 2 }}>
                <button
                  onClick={() => {
                    setSelectedModule('all')
                    setQuery('')
                    onSelectCollection(collection.id)
                  }}
                  style={{
                    width: '100%',
                    minHeight: 46,
                    border: 'none',
                    borderRadius: 7,
                    background: active ? 'var(--paper-3)' : 'transparent',
                    color: active ? 'var(--ink)' : 'var(--ink-2)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                    padding: '7px 9px',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                  }}
                >
                  <span style={{ width: 14, height: 14, flexShrink: 0, display: 'flex' }}>
                    <DatabaseIcon color={active ? 'var(--accent)' : 'var(--soft)'} />
                  </span>
                  <span style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{collection.name}</span>
                    <span style={{ fontSize: 10, color: 'var(--soft)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{formatDate(collection.lastPulledAt)}</span>
                  </span>
                  <span style={{ color: 'var(--soft)', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{collection.tokenCount ?? collection.variableCount ?? 0}</span>
                </button>

                {showModules && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 1, margin: '3px 0 6px 19px', paddingLeft: 9, borderLeft: '1px solid var(--line)' }}>
                    {MODULE_ORDER.filter(module => moduleCounts.has(module)).map(module => (
                      <ModuleNavButton
                        key={module}
                        active={selectedModule === module}
                        label={MODULE_LABELS[module]}
                        count={moduleCounts.get(module) || 0}
                        onClick={() => setSelectedModule(module)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          })}

          {!collections.length && !isLoading && (
            <div style={{ padding: '18px 10px', fontSize: 11, lineHeight: 1.5, color: 'var(--soft)', textAlign: 'center' }}>
              No Figma collections yet. Pull from Figma to view collections.
            </div>
          )}
        </div>
      </aside>

      <section style={{ display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
        <div style={{ height: 48, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', borderBottom: '1px solid var(--line)', background: 'var(--bg)' }}>
          <span style={{ fontSize: 11, color: 'var(--mid)', fontWeight: 700, minWidth: 80, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{detail?.name || 'Collections'}</span>
          <div style={{ flex: 1 }} />
          <button onClick={onRefresh} disabled={isLoading} title="Refresh collections" style={{ width: 30, height: 30, border: '1px solid var(--line)', borderRadius: 8, background: 'var(--bg)', color: isLoading ? 'var(--accent)' : 'var(--mid)', cursor: isLoading ? 'default' : 'pointer', opacity: isLoading ? 0.65 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M13 8a5 5 0 1 1-1.45-3.53" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M13 3.5V6h-2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <label style={{ width: 'clamp(160px, 28vw, 260px)', height: 30, border: '1px solid var(--line)', borderRadius: 8, background: 'var(--bg)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', color: 'var(--line-2)', minWidth: 0 }}>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
              <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tokens..." style={{ width: '100%', minWidth: 0, border: 'none', outline: 'none', background: 'transparent', color: 'var(--ink-2)', fontSize: 12, fontFamily: 'inherit' }} />
          </label>
        </div>

        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {error && (
            <div style={{ padding: 14, color: 'var(--accent)', fontSize: 11, fontWeight: 700 }}>{error}</div>
          )}
          {isLoading && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 1.2fr) 92px minmax(120px, 0.8fr) 74px', gap: 10, padding: '9px 14px', borderBottom: '1px solid var(--line)', color: 'var(--ink)', fontSize: 11, fontWeight: 800, background: 'var(--paper)' }}>
                <span>Name</span>
                <span>Module</span>
                <span>Value</span>
                <span>Type</span>
              </div>
              <CollectionsLoadingSkeleton />
            </div>
          )}
          {!isLoading && !error && !collections.length && (
            <EmptyState title="No Figma collections yet" description="Pull from Figma to view collections in this project." />
          )}
          {!isLoading && collections.length > 0 && !detail && (
            <EmptyState title="Select a collection" description="Choose a Figma collection to view its token snapshot." />
          )}
          {!isLoading && detail && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 1.2fr) 92px minmax(120px, 0.8fr) 74px', gap: 10, padding: '9px 14px', borderBottom: '1px solid var(--line)', color: 'var(--ink)', fontSize: 11, fontWeight: 800, background: 'var(--paper)' }}>
                <span>Name</span>
                <span>Module</span>
                <span>Value</span>
                <span>Type</span>
              </div>
              {filteredTokens.map(token => (
                <div key={token.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 1.2fr) 92px minmax(120px, 0.8fr) 74px', gap: 10, alignItems: 'center', minHeight: 38, padding: '6px 14px', borderBottom: '1px solid var(--paper-2)', fontSize: 11, color: 'var(--ink-2)' }}>
                  <span title={token.name} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{token.name}</span>
                  <span style={{ justifySelf: 'start', border: '1px solid var(--line)', borderRadius: 6, padding: '2px 6px', background: 'var(--paper-3)', color: 'var(--ink-2)', fontSize: 10, fontWeight: 700 }}>{MODULE_LABELS[token.module]}</span>
                  <span title={String(token.value ?? '')} style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
                    {isColorValue(token) && <span style={{ width: 16, height: 16, borderRadius: 4, border: '1px solid var(--line)', background: String(token.value), flexShrink: 0 }} />}
                    {token.value ?? '-'}
                  </span>
                  <span style={{ color: 'var(--soft)', fontSize: 10, fontWeight: 700 }}>{token.resolvedType || token.unit || '-'}</span>
                </div>
              ))}
              {!filteredTokens.length && (
                <EmptyState title="No matching tokens" description="Try another module or search term." />
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
