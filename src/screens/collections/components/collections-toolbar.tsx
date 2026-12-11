/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { RefreshCw, Search } from 'lucide-react'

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
        <RefreshCw size={14} aria-hidden="true" />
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
        <Search size={13} aria-hidden="true" style={{ flexShrink: 0 }} />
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
