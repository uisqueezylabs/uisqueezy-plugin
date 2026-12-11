/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect } from 'react'
import { SignInPanel } from '@/components/sign-in-panel'
import {
  DesignTokensEmptyState,
  DesignTokensHeader,
  DesignTokensNotice,
  DesignTokensSidebar,
  DesignTokensStyleList,
  DesignTokensVariableTable,
} from '@/screens/design-tokens/components'
import { useDesignTokensScreen } from '@/screens/design-tokens/hooks'
import type { DesignTokensTab } from '@/screens/design-tokens/types'
import { DesignTokensScreenText } from '@/screens/design-tokens/utils'
import type { IDesignTokensView } from '@/types'

interface IDesignTokensScreenProps {
  tab: DesignTokensTab
  isPulling: boolean
  onPull: () => void
  view: IDesignTokensView | null
  status: 'idle' | 'loading' | 'success' | 'error'
  error: string | null
  fetchedAt: number | null
  isAuthenticated: boolean
  onSignIn: () => void
  onLoad: () => void
  onRefresh: () => void
  onCopy: (value: string) => void
  copiedValue: string | null
}

/** Tokens (All tokens by type) and Collections of a project on the design tokens model, as trees like the client. */
export function DesignTokensScreen({
  tab,
  isPulling,
  onPull,
  view,
  status,
  error,
  fetchedAt,
  isAuthenticated,
  onSignIn,
  onLoad,
  onRefresh,
  onCopy,
  copiedValue,
}: IDesignTokensScreenProps) {
  const screen = useDesignTokensScreen(view, tab)

  useEffect(() => {
    if (isAuthenticated && status === 'idle') onLoad()
  }, [isAuthenticated, status, onLoad])

  if (!isAuthenticated) {
    return (
      <SignInPanel
        title="Sign in to see your tokens"
        description="Your UISqueezy design tokens show up here after you sign in."
        actionLabel="Sign in to UISqueezy"
        onAction={onSignIn}
      />
    )
  }

  if (!view) {
    return (
      <div style={{ padding: 32, textAlign: 'center', fontSize: 12, color: error ? 'var(--accent)' : 'var(--soft)' }}>
        {error ? error : 'Loading design tokens...'}
        {error && (
          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              onClick={onRefresh}
              style={{
                height: 30,
                padding: '0 12px',
                border: '1px solid var(--line)',
                borderRadius: 8,
                background: 'var(--bg)',
                color: 'var(--ink-2)',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              Try again
            </button>
          </div>
        )}
      </div>
    )
  }

  const empty = DesignTokensScreenText.empty(view, screen.active, screen.searching, screen.section)

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(184px, 22%) minmax(0, 1fr)',
        height: '100%',
        minHeight: 0,
        background: 'var(--bg)',
        overflow: 'hidden',
      }}
    >
      <DesignTokensSidebar
        tab={tab}
        items={screen.items}
        activeKey={screen.active?.key ?? null}
        onSelect={screen.select}
      />
      <section style={{ display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
        <DesignTokensHeader
          title={screen.active?.label ?? ''}
          query={screen.query}
          onQueryChange={screen.setQuery}
          modes={screen.collection?.modes ?? []}
          modeId={screen.modeId}
          onModeChange={screen.selectMode}
          isRefreshing={status === 'loading'}
          fetchedAt={fetchedAt}
          error={error}
          onRefresh={onRefresh}
        />
        <DesignTokensNotice view={view} />
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {empty ? (
            <DesignTokensEmptyState {...empty} isPulling={isPulling} onPull={onPull} />
          ) : screen.section?.kind === 'styles' ? (
            <DesignTokensStyleList
              rows={screen.styleRows}
              onToggleGroup={screen.toggleGroup}
              onCopy={onCopy}
              copiedValue={copiedValue}
            />
          ) : (
            <DesignTokensVariableTable
              rows={screen.variableRows}
              modeOf={screen.modeOf}
              onToggleGroup={screen.toggleGroup}
              onCopy={onCopy}
              copiedValue={copiedValue}
            />
          )}
        </div>
      </section>
    </div>
  )
}
