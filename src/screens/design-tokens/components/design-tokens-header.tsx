/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

interface IDesignTokensHeaderProps {
  title: string
  query: string
  onQueryChange: (query: string) => void
  modes: Array<{ id: string; name: string }>
  modeId: string | null
  onModeChange: (modeId: string) => void
  isRefreshing: boolean
  fetchedAt: number | null
  error: string | null
  onRefresh: () => void
}

export function DesignTokensHeader({
  title,
  query,
  onQueryChange,
  modes,
  modeId,
  onModeChange,
  isRefreshing,
  fetchedAt,
  error,
  onRefresh,
}: IDesignTokensHeaderProps) {
  const fetchedLabel = fetchedAt
    ? `Updated ${new Date(fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    : 'Not loaded'
  const control = {
    height: 30,
    border: '1px solid var(--line)',
    borderRadius: 8,
    background: 'var(--bg)',
    fontFamily: 'inherit',
  } as const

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
          maxWidth: 140,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </span>
      <div style={{ flex: 1 }} />
      <span
        title={error || fetchedLabel}
        style={{
          fontSize: 10,
          fontWeight: 600,
          color: error || isRefreshing ? 'var(--accent)' : 'var(--soft)',
          whiteSpace: 'nowrap',
        }}
      >
        {error ? 'Load failed' : isRefreshing ? 'Refreshing...' : fetchedLabel}
      </span>
      <button
        type="button"
        title="Refresh from UISqueezy"
        onClick={onRefresh}
        disabled={isRefreshing}
        style={{
          ...control,
          width: 30,
          color: isRefreshing ? 'var(--accent)' : 'var(--mid)',
          cursor: isRefreshing ? 'default' : 'pointer',
          opacity: isRefreshing ? 0.65 : 1,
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
      {modes.length > 1 && (
        <select
          aria-label="Mode"
          title="Show values of this mode"
          value={modeId ?? ''}
          onChange={(event) => onModeChange(event.target.value)}
          style={{
            ...control,
            maxWidth: 130,
            color: 'var(--ink-2)',
            fontSize: 11,
            fontWeight: 600,
            padding: '0 6px',
            cursor: 'pointer',
          }}
        >
          {modes.map((mode) => (
            <option key={mode.id} value={mode.id}>
              {mode.name}
            </option>
          ))}
        </select>
      )}
      <label
        style={{
          ...control,
          width: 'clamp(150px, 28vw, 280px)',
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
          placeholder="Search..."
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
