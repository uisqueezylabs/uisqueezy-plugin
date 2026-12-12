/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type React from 'react'
import { Skeleton } from '@/components/loader'
import { PageSection } from '@/components/page'
import { useI18n } from '@/i18n'
import type { ISyncDiff } from '@/shared'
import { Button } from '@/ui'

interface ISyncDiffPanelProps {
  diff: ISyncDiff | null
  status: 'idle' | 'loading' | 'success' | 'error'
  error: string | null
  canPull: boolean
  isPulling: boolean
  onPull: () => void
}

/**
 * How the open file and its project differ. An empty project asks for the first pull (the file's
 * variables go to UISqueezy); otherwise the counts tell whether a pull or a sync is due.
 */
export function SyncDiffPanel({ diff, status, error, canPull, isPulling, onPull }: ISyncDiffPanelProps) {
  const { t, tn } = useI18n()
  const firstPull = !!diff && diff.uisqueezyCount === 0 && diff.figmaCount > 0
  const total = diff ? diff.changed + diff.onlyInFigma + diff.onlyInUISqueezy : 0

  let body: React.ReactNode
  if (status === 'error') {
    body = (
      <div
        className="uq-notice"
        style={{ borderColor: 'var(--error-border)', background: 'var(--error-bg)', color: 'var(--error)' }}
      >
        {error || t('home.diff.failed')}
      </div>
    )
  } else if (!diff) {
    body = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} aria-busy="true">
        <Skeleton width="60%" height={12} />
        <Skeleton width="40%" height={12} />
      </div>
    )
  } else if (firstPull) {
    body = (
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 240px', minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-highlighted)' }}>
            {t('home.diff.firstPullTitle')}
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 11.5, lineHeight: 1.5, color: 'var(--text-muted)' }}>
            {tn('home.diff.firstPullDescription', diff.figmaCount)}
          </p>
        </div>
        <Button size="lg" onClick={onPull} disabled={!canPull || isPulling}>
          {t('home.diff.firstPullAction')}
        </Button>
      </div>
    )
  } else if (total === 0) {
    body = <p style={{ margin: 0, fontSize: 11.5, color: 'var(--text-muted)' }}>{t('home.diff.same')}</p>
  } else {
    body = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-highlighted)' }}>
          {tn('home.diff.total', total)}
        </div>
        <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11.5, lineHeight: 1.6, color: 'var(--text-muted)' }}>
          {diff.changed > 0 && <li>{tn('home.diff.changed', diff.changed)}</li>}
          {diff.onlyInFigma > 0 && <li>{tn('home.diff.onlyInFigma', diff.onlyInFigma)}</li>}
          {diff.onlyInUISqueezy > 0 && <li>{tn('home.diff.onlyInUISqueezy', diff.onlyInUISqueezy)}</li>}
        </ul>
        <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)' }}>{t('home.diff.hint')}</p>
      </div>
    )
  }

  return (
    <PageSection label={t('home.diff.label')}>
      <div style={{ padding: '16px 18px 18px' }}>{body}</div>
    </PageSection>
  )
}
