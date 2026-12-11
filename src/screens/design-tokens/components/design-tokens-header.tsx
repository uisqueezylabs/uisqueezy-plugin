/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { RefreshCw } from 'lucide-react'
import { Button, SearchInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui'
import { cn } from '@/utils/cn'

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
  const _control = {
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
      <Button
        variant="outline"
        size="icon"
        title="Refresh from UISqueezy"
        aria-label="Refresh from UISqueezy"
        onClick={onRefresh}
        disabled={isRefreshing}
        className={cn('size-7.5 text-muted-foreground', isRefreshing && 'text-foreground')}
      >
        <RefreshCw className={isRefreshing ? 'uq-spin' : undefined} aria-hidden="true" />
      </Button>
      {modes.length > 1 && (
        <Select value={modeId ?? undefined} onValueChange={onModeChange}>
          <SelectTrigger aria-label="Mode" title="Show values of this mode" className="h-7.5 max-w-32.5 min-w-0">
            <SelectValue placeholder="Mode">{modes.find((mode) => mode.id === modeId)?.name}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {modes.map((mode) => (
              <SelectItem key={mode.id} value={mode.id}>
                {mode.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <SearchInput
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search..."
        style={{ width: 'clamp(150px, 28vw, 280px)' }}
      />
    </div>
  )
}
