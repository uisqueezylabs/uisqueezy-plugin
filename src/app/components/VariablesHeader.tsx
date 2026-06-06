import React from 'react'
import type { CollectionNavItem } from './CollectionsPanel'

export type ColorViewMode = 'list' | 'grid'

interface VariablesHeaderProps {
  activeCollection: CollectionNavItem
  query: string
  onQueryChange: (query: string) => void
  colorViewMode: ColorViewMode
  onColorViewModeChange: (mode: ColorViewMode) => void
}

function ViewModeButton({
  active,
  mode,
  title,
  onClick,
}: {
  active: boolean
  mode: ColorViewMode
  title: string
  onClick: () => void
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      style={{
        width: 34,
        height: 24,
        border: 'none',
        borderRadius: 6,
        background: active ? '#fff' : 'transparent',
        color: active ? '#4f46e5' : '#6b7280',
        boxShadow: active ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
        cursor: 'pointer',
        fontFamily: 'inherit',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {mode === 'list' ? (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M5.5 4h7M5.5 8h7M5.5 12h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M3.2 4h.1M3.2 8h.1M3.2 12h.1" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  )
}

export function VariablesHeader({
  activeCollection,
  query,
  onQueryChange,
  colorViewMode,
  onColorViewModeChange,
}: VariablesHeaderProps) {
  const isColors = activeCollection.key === 'colors'

  return (
    <div style={{ height: 48, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 10, padding: '7px 12px', borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
      <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 700, minWidth: 96 }}>{activeCollection.label}</span>

      <div style={{ flex: 1 }} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, flexShrink: 0 }}>
        {isColors && (
          <div style={{ height: 28, background: '#f3f4f6', borderRadius: 8, padding: 2, display: 'flex', gap: 2, flexShrink: 0 }}>
            <ViewModeButton active={colorViewMode === 'list'} mode="list" title="List view" onClick={() => onColorViewModeChange('list')} />
            <ViewModeButton active={colorViewMode === 'grid'} mode="grid" title="Grid view" onClick={() => onColorViewModeChange('grid')} />
          </div>
        )}

        <label style={{ width: 320, height: 30, border: '1px solid #e5e7eb', borderRadius: 8, background: '#fff', display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', color: '#cbd5e1' }}>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.6" />
            <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={event => onQueryChange(event.target.value)}
            placeholder={`Search ${activeCollection.label.toLowerCase()}...`}
            style={{ width: '100%', minWidth: 0, border: 'none', outline: 'none', background: 'transparent', color: '#374151', fontSize: 12, fontFamily: 'inherit' }}
          />
        </label>
      </div>
    </div>
  )
}
