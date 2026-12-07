/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

interface ICollectionsToolbarProps {
  title: string
  query: string
  isLoading: boolean
  onQueryChange: (query: string) => void
  onRefresh: () => void
}

export function CollectionsToolbar({ title, query, isLoading, onQueryChange, onRefresh }: ICollectionsToolbarProps) {
  return (
    <div
      style={{
        height: 48,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '7px 12px',
        borderBottom: '1px solid var(--line)',
        background: 'var(--bg)',
      }}
    >
      <span
        style={{
          fontSize: 11,
          color: 'var(--mid)',
          fontWeight: 700,
          minWidth: 80,
          maxWidth: 220,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </span>
      <div style={{ flex: 1 }} />
      <button
        type="button"
        onClick={onRefresh}
        disabled={isLoading}
        title="Refresh collections"
        style={{
          width: 30,
          height: 30,
          border: '1px solid var(--line)',
          borderRadius: 8,
          background: 'var(--bg)',
          color: isLoading ? 'var(--accent)' : 'var(--mid)',
          cursor: isLoading ? 'default' : 'pointer',
          opacity: isLoading ? 0.65 : 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M13 8a5 5 0 1 1-1.45-3.53" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M13 3.5V6h-2.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <label
        style={{
          width: 'clamp(160px, 28vw, 260px)',
          height: 30,
          border: '1px solid var(--line)',
          borderRadius: 8,
          background: 'var(--bg)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 10px',
          color: 'var(--line-2)',
          minWidth: 0,
        }}
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search tokens..."
          style={{
            width: '100%',
            minWidth: 0,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            color: 'var(--ink-2)',
            fontSize: 12,
            fontFamily: 'inherit',
          }}
        />
      </label>
    </div>
  )
}
