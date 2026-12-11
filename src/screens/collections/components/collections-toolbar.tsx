/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { RefreshCw } from 'lucide-react'
import { Button, SearchInput } from '@/ui'
import { cn } from '@/utils/cn'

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
      <Button
        variant="outline"
        size="icon"
        title="Refresh collections"
        aria-label="Refresh collections"
        onClick={onRefresh}
        disabled={isLoading}
        className={cn('size-7.5 text-muted-foreground', isLoading && 'text-foreground')}
      >
        <RefreshCw className={isLoading ? 'uq-spin' : undefined} aria-hidden="true" />
      </Button>
      <SearchInput
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search tokens..."
        style={{ width: 'clamp(160px, 28vw, 260px)' }}
      />
    </div>
  )
}
