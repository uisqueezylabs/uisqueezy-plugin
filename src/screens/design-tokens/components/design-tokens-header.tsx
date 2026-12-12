/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Plus, RefreshCw } from 'lucide-react'
import { useI18n } from '@/i18n'
import type { DesignTokenSource } from '@/types'
import {
  Badge,
  Button,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/ui'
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
  /** Names where refresh reads from. */
  source: DesignTokenSource
  onRefresh: () => void
  /** Opens the token editor: only for the open Figma file. */
  onNewToken?: () => void
  /** Why a new token can't be added yet (no collection in the file). */
  newTokenBlocked?: string | null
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
  source,
  onRefresh,
  onNewToken,
  newTokenBlocked = null,
}: IDesignTokensHeaderProps) {
  const refreshLabel = source === 'figma' ? 'designTokens.refreshFile' : 'designTokens.refresh'
  const { t, locale } = useI18n()
  const fetchedLabel = fetchedAt
    ? t('designTokens.updatedAt', {
        time: new Date(fetchedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
      })
    : t('designTokens.notLoaded')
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
      {source === 'figma' && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge variant="outline" className="shrink-0 text-[10px]">
              {t('designTokens.sourceFile')}
            </Badge>
          </TooltipTrigger>
          <TooltipContent>{t('designTokens.sourceFileInfo')}</TooltipContent>
        </Tooltip>
      )}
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
        {error ? t('designTokens.loadFailed') : isRefreshing ? t('designTokens.refreshing') : fetchedLabel}
      </span>
      <Button
        variant="outline"
        size="icon"
        title={t(refreshLabel)}
        aria-label={t(refreshLabel)}
        onClick={onRefresh}
        disabled={isRefreshing}
        className={cn('size-7.5 text-muted-foreground', isRefreshing && 'text-foreground')}
      >
        <RefreshCw className={isRefreshing ? 'uq-spin' : undefined} aria-hidden="true" />
      </Button>
      {modes.length > 1 && (
        <Select value={modeId ?? undefined} onValueChange={onModeChange}>
          <SelectTrigger
            aria-label={t('designTokens.mode')}
            title={t('designTokens.modeInfo')}
            className="h-7.5 max-w-32.5 min-w-0"
          >
            <SelectValue placeholder={t('designTokens.mode')}>
              {modes.find((mode) => mode.id === modeId)?.name}
            </SelectValue>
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
        placeholder={t('designTokens.search')}
        style={{ width: 'clamp(150px, 28vw, 280px)' }}
      />
      {onNewToken && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="inline-flex shrink-0">
              <Button
                size="sm"
                className="h-7.5 max-[899px]:w-7.5 max-[899px]:px-0"
                aria-label={t('designTokens.editor.newToken')}
                disabled={Boolean(newTokenBlocked)}
                onClick={onNewToken}
              >
                <Plus aria-hidden="true" />
                <span className="max-[899px]:hidden">{t('designTokens.editor.newToken')}</span>
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>{newTokenBlocked ?? t('designTokens.editor.newToken')}</TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}
