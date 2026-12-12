/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Braces, SearchX, TriangleAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Loader } from '@/components/loader'
import { useI18n } from '@/i18n'
import type { IDesignTokensView } from '@/types'
import { Button, SearchInput } from '@/ui'
import { DevEmptyState, DevTokenRow } from './components'
import { devTokenGroups } from './utils'

interface IDevTokensScreenProps {
  view: IDesignTokensView | null
  status: 'idle' | 'loading' | 'success' | 'error'
  error: string | null
  names: Record<string, string>
  copiedValue: string | null
  onCopy: (text: string) => void
  onRetry: () => void
}

/** Dev Mode Tokens tab: the open file's tokens by collection, searchable, with CSS names to copy. */
export function DevTokensScreen({ view, status, error, names, copiedValue, onCopy, onRetry }: IDevTokensScreenProps) {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const groups = useMemo(() => devTokenGroups(view, names, query), [view, names, query])

  if (!view && status === 'error') {
    return (
      <DevEmptyState
        icon={<TriangleAlert />}
        title={t('devMode.tokens.error')}
        description={error ?? undefined}
        action={
          <Button variant="outline" size="sm" onClick={onRetry}>
            {t('devMode.tokens.retry')}
          </Button>
        }
      />
    )
  }
  if (!view) return <Loader label={t('devMode.tokens.loading')} />
  if (!view.variableCount) return <DevEmptyState icon={<Braces />} title={t('devMode.tokens.empty')} />

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <SearchInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('devMode.tokens.search')}
          aria-label={t('devMode.tokens.search')}
        />
      </div>
      <div className="flex-1 overflow-auto">
        {!groups.length && <DevEmptyState icon={<SearchX />} title={t('devMode.tokens.emptySearch', { query })} />}
        {groups.map((group) => (
          <section key={group.id}>
            <h2 className="uq-section-label">{group.name}</h2>
            {group.rows.map((row) => (
              <DevTokenRow
                key={row.id}
                name={row.name}
                value={row.value}
                swatch={row.swatch ?? (row.type === 'COLOR' ? 'transparent' : undefined)}
                cssName={row.cssName}
                copied={copiedValue === row.cssName}
                onCopy={onCopy}
              />
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
