/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Loader, Skeleton } from '@/components/loader'
import type { ITranslate } from '@/i18n'
import { useI18n } from '@/i18n'
import type { DesignTokenSource } from '@/types'
import type { DesignTokensTab } from '../types'

const SIDEBAR_ROWS = [
  { key: 'a', width: 62 },
  { key: 'b', width: 48 },
  { key: 'c', width: 54 },
  { key: 'd', width: 40 },
  { key: 'e', width: 70 },
  { key: 'f', width: 44 },
  { key: 'g', width: 58 },
  { key: 'h', width: 50 },
]
const TABLE_ROWS = [0, 1, 2, 3, 4, 5, 6, 7]

interface IDesignTokensLoadingProps {
  tab: DesignTokensTab
  caption: string
}

/** First load of the design tokens screen: the screen's shape with shimmering rows and the loader. */
export function DesignTokensLoading({ tab, caption }: IDesignTokensLoadingProps) {
  const { t } = useI18n()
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
      <aside style={{ borderRight: '1px solid var(--line)', minWidth: 0 }}>
        <div
          style={{
            height: 48,
            padding: '0 14px',
            display: 'flex',
            alignItems: 'center',
            borderBottom: '1px solid var(--paper-3)',
            fontSize: 11,
            color: 'var(--mid)',
            fontWeight: 800,
            letterSpacing: '0.02em',
          }}
        >
          {tab === 'all' ? 'ALL TOKENS' : 'COLLECTIONS'}
        </div>
        <div style={{ padding: '12px 14px', display: 'grid', gap: 14 }}>
          {SIDEBAR_ROWS.map(({ key, width }) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Skeleton width={`${width}%`} height={10} />
              <span style={{ flex: 1 }} />
              <Skeleton width={20} height={12} radius={999} />
            </div>
          ))}
        </div>
      </aside>
      <section style={{ position: 'relative', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div
          style={{
            height: 48,
            padding: '0 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            borderBottom: '1px solid var(--paper-3)',
          }}
        >
          <Skeleton width={96} height={12} />
          <span style={{ flex: 1 }} />
          <Skeleton width={180} height={28} radius={8} />
        </div>
        <div style={{ opacity: 0.7 }}>
          {TABLE_ROWS.map((row) => (
            <div
              key={row}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr) 64px',
                gap: 10,
                alignItems: 'center',
                height: 36,
                padding: '0 14px',
                borderBottom: '1px solid var(--paper-2)',
              }}
            >
              <Skeleton width={`${50 + (row % 3) * 14}%`} />
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Skeleton width={12} height={12} radius={3} />
                <Skeleton width="44%" />
              </span>
              <Skeleton width={36} height={8} />
            </div>
          ))}
        </div>
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 15,
            display: 'grid',
            placeItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              borderRadius: 14,
              background: 'var(--bg)',
              boxShadow: '0 8px 24px var(--shadow-soft)',
              border: '1px solid var(--border)',
            }}
          >
            <Loader label={t('designTokens.preparing')} caption={caption} />
          </div>
        </div>
      </section>
    </div>
  )
}

/** Where the tokens come from, and for the open file how many variables are read so far. */
DesignTokensLoading.caption = (
  source: DesignTokenSource,
  progress: { done: number; total: number } | null,
  { t }: Pick<ITranslate, 't'>,
): string => {
  if (source !== 'figma') return t('designTokens.loaderCaption')
  if (progress && progress.total > 0)
    return t('designTokens.readingFile', { done: progress.done, total: progress.total })
  return t('designTokens.loaderCaptionFigma')
}
