/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type CSSProperties, useEffect } from 'react'
import { Loader } from '@/components/loader'
import { useI18n } from '@/i18n'
import {
  DesignTokensEmptyState,
  DesignTokensHeader,
  DesignTokensLoading,
  DesignTokensNotice,
  DesignTokensSidebar,
  DesignTokensStyleList,
  DesignTokensVariableTable,
  TokenEditor,
} from '@/screens/design-tokens/components'
import { useDesignTokensScreen, useTokenEditor } from '@/screens/design-tokens/hooks'
import type { DesignTokensTab, TokenEditAccess } from '@/screens/design-tokens/types'
import { DesignTokensScreenText } from '@/screens/design-tokens/utils'
import type { DesignTokenSource, IDesignTokenFocus, IDesignTokensView } from '@/types'

/** Centers the loader in the plugin window, whatever its size: the loader stays still when the window is resized. */
const CENTERED: CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 15,
  display: 'grid',
  placeItems: 'center',
  pointerEvents: 'none',
}

interface IDesignTokensScreenProps {
  tab: DesignTokensTab
  isPulling: boolean
  /** Pulls the file into UISqueezy: only for a linked project. */
  onPull?: () => void
  /** Open Figma file (no sign-in) or a linked UISqueezy project. */
  source: DesignTokenSource
  view: IDesignTokensView | null
  status: 'idle' | 'loading' | 'success' | 'error'
  error: string | null
  fetchedAt: number | null
  onLoad: () => void
  onRefresh: () => void
  onCopy: (value: string) => void
  copiedValue: string | null
  /** Token to open on, from the export health check. */
  focus?: IDesignTokenFocus | null
  /** Variables read so far from the open file. */
  progress?: { done: number; total: number } | null
  /** Reads the open file again after the token editor changed it (no loader). */
  onReload?: () => void
  /** Where the token editor writes; missing or null: read only. */
  edit?: TokenEditAccess | null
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
  source,
  onLoad,
  onRefresh,
  onCopy,
  copiedValue,
  focus = null,
  progress = null,
  onReload,
  edit = null,
}: IDesignTokensScreenProps) {
  const i18n = useI18n()
  const { t } = i18n
  const screen = useDesignTokensScreen(view, tab, focus)
  const editable = Boolean(edit && onReload)
  const editor = useTokenEditor(view, () => onReload?.(), edit?.mode === 'project' ? edit.projectId : null)

  useEffect(() => {
    if (status === 'idle') onLoad()
  }, [status, onLoad])

  const loaderCaption = DesignTokensLoading.caption(source, progress, i18n)
  if (!view && !error) return <DesignTokensLoading tab={tab} caption={loaderCaption} />

  if (!view) {
    return (
      <div
        role="alert"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          padding: '48px 24px',
          textAlign: 'center',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            display: 'grid',
            placeItems: 'center',
            background: 'var(--error-bg)',
            color: 'var(--error)',
            fontSize: 16,
            fontWeight: 800,
          }}
        >
          !
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-highlighted)' }}>
          {t('designTokens.loadFailedTitle')}
        </span>
        <span style={{ maxWidth: 360, fontSize: 11, color: 'var(--text-muted)' }}>{error}</span>
        <button
          type="button"
          onClick={onRefresh}
          style={{
            marginTop: 6,
            height: 30,
            padding: '0 14px',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            background: 'var(--primary)',
            color: 'var(--on-primary)',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {t('designTokens.tryAgain')}
        </button>
      </div>
    )
  }

  const empty = DesignTokensScreenText.empty(screen.active, screen.searching, screen.section, i18n, source)

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(184px, 22%) minmax(0, 1fr)',
        gridTemplateRows: 'minmax(0, 1fr)',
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
          source={source}
          onRefresh={onRefresh}
          onNewToken={
            editable && screen.section?.kind !== 'styles'
              ? () => {
                  const target = screen.collection ?? view.collections[0]
                  const preset = screen.section?.kind === 'preset' ? screen.section.preset : null
                  if (target) editor.openNew(target, preset)
                }
              : undefined
          }
          newTokenBlocked={
            view.collections.length
              ? edit?.mode === 'project'
                ? edit.blocked
                : null
              : t('designTokens.editor.noCollections')
          }
        />
        <DesignTokensNotice view={view} />
        <div
          aria-busy={status === 'loading'}
          style={{ position: 'relative', flex: 1, minHeight: 0, overflowY: status === 'loading' ? 'hidden' : 'auto' }}
        >
          {status === 'loading' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 2,
                background: 'color-mix(in oklch, var(--bg) 78%, transparent)',
                backdropFilter: 'blur(1.5px)',
              }}
            />
          )}
          {status === 'loading' && (
            <div style={CENTERED}>
              <div
                style={{
                  borderRadius: 14,
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  boxShadow: '0 8px 24px var(--shadow-soft)',
                }}
              >
                <Loader label={t('designTokens.fetching')} caption={loaderCaption} />
              </div>
            </div>
          )}
          {empty ? (
            <DesignTokensEmptyState
              {...empty}
              isPulling={isPulling}
              onPull={source === 'uisqueezy' ? onPull : undefined}
            />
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
              onEdit={editable ? editor.openEdit : undefined}
            />
          )}
        </div>
      </section>
      {editable && edit && <TokenEditor editor={editor} view={view} access={edit} />}
    </div>
  )
}
