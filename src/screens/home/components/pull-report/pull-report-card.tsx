// -----------------------------------------------------------------

// Copyright © 2026 UISqueezy Inc.
// Licensed under the MIT License. See LICENSE in the project root.
// -----------------------------------------------------------------

import { useI18n } from '@/i18n'
import { PullReportSection } from '@/screens/home/components/pull-report/pull-report-section'
import { pullReportStats, pullSectionTotal } from '@/screens/home/utils'
import { type IPullReportSummary, PullReport } from '@/shared'

interface IPullReportCardProps {
  report: IPullReportSummary
  onDismiss: () => void
}

/** What the last pull changed in UISqueezy, and what needs a look. Stays until dismissed. */
export function PullReportCard({ report, onDismiss }: IPullReportCardProps) {
  const i18n = useI18n()
  const { t } = i18n
  const stats = pullReportStats(report, i18n)

  return (
    <section style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
          padding: '10px 12px',
          background: 'var(--bg-muted)',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10.5, color: 'var(--mid)' }}>{t('pullReport.title')}</div>
          <div style={{ marginTop: 2, fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
            {PullReport.headline(report)}
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          title={t('pullReport.dismiss')}
          aria-label={t('pullReport.dismissLabel')}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--mid)',
            cursor: 'pointer',
            fontSize: 14,
            lineHeight: 1,
            padding: 2,
          }}
        >
          ×
        </button>
      </div>

      <dl
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))`,
          borderTop: '1px solid var(--line)',
        }}
      >
        {stats.map((stat, i) => (
          <div key={stat.label} style={{ padding: '8px 12px', borderLeft: i ? '1px solid var(--line)' : 'none' }}>
            <dt style={{ fontSize: 10, color: 'var(--mid)' }}>{stat.label}</dt>
            <dd
              style={{
                marginTop: 2,
                fontSize: 13,
                fontWeight: 700,
                color: 'var(--ink)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      {report.sections.map((section) => (
        <PullReportSection key={section.key} section={section} total={pullSectionTotal(report, section)} />
      ))}

      {report.snapshotId && (
        <div
          style={{
            borderTop: '1px solid var(--line)',
            padding: '8px 12px',
            fontSize: 10.5,
            lineHeight: 1.5,
            color: 'var(--mid)',
          }}
        >
          {report.needsReview ? `${t('pullReport.notExpected')} ` : ''}
          {t('pullReport.snapshot')}
        </div>
      )}
    </section>
  )
}
