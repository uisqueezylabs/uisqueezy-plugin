// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React, { useState } from 'react'
import { MAX_REPORT_ITEMS, pullHeadline, type IPullReportSection, type IPullReportSummary } from '../plugin/pull-report'

interface IPullReportCardProps {
  report: IPullReportSummary
  onDismiss: () => void
}

const MODULE_LABEL: Record<string, string> = {
  color: 'Color',
  typography: 'Typography',
  spacing: 'Spacing',
  size: 'Size',
  radii: 'Radius',
  shadow: 'Shadow',
  breakpoint: 'Breakpoint',
  zIndex: 'Z-index',
}

function Section({ section, total }: { section: IPullReportSection; total: number }) {
  const [open, setOpen] = useState(false)
  const accent = section.tone === 'warning' ? 'var(--warning)' : 'var(--mid)'

  return (
    <div style={{ borderTop: '1px solid var(--line)' }}>
      <button
        onClick={() => setOpen(value => !value)}
        aria-expanded={open}
        style={{ width: '100%', display: 'flex', alignItems: 'flex-start', gap: 8, padding: '9px 12px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: 'var(--ink)' }}
      >
        <span style={{ width: 6, height: 6, borderRadius: 999, background: accent, marginTop: 5, flexShrink: 0 }} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: 11.5, fontWeight: 700 }}>{section.title}</span>
          <span style={{ display: 'block', marginTop: 2, fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>{section.description}</span>
        </span>
        <span style={{ fontSize: 10.5, color: 'var(--mid)', flexShrink: 0 }}>{open ? 'Hide' : 'Show'}</span>
      </button>
      {open && (
        <ul style={{ listStyle: 'none', margin: 0, padding: '0 12px 10px 26px', display: 'flex', flexDirection: 'column', gap: 3 }}>
          {section.items.map((item, index) => (
            <li key={`${item.label}-${index}`} style={{ display: 'flex', gap: 8, fontSize: 10.5, color: 'var(--ink-2)', minWidth: 0 }}>
              <span style={{ fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>{item.label}</span>
              <span style={{ color: 'var(--soft)', flexShrink: 0 }}>{section.key === 'warnings' ? item.module : MODULE_LABEL[item.module] ?? item.module}</span>
            </li>
          ))}
          {total > MAX_REPORT_ITEMS && (
            <li style={{ fontSize: 10.5, color: 'var(--soft)' }}>and {total - MAX_REPORT_ITEMS} more</li>
          )}
        </ul>
      )}
    </div>
  )
}

/** What the last pull changed in UISqueezy, and what needs a look. Stays until dismissed. */
export function PullReportCard({ report, onDismiss }: IPullReportCardProps) {
  const stats = [
    { label: 'Changed', value: report.updated },
    { label: 'New tokens', value: report.counts.created },
    { label: 'Linked', value: report.counts.linked },
    ...(report.counts.modeAxes ? [{ label: 'Mode sets', value: report.counts.modeAxes }] : []),
  ]
  const sectionTotal = (section: IPullReportSection) =>
    section.key === 'warnings' ? report.counts.warnings : report.counts[section.key]

  return (
    <section style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 12px', background: 'var(--bg-muted)' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10.5, color: 'var(--mid)' }}>Last pull from Figma</div>
          <div style={{ marginTop: 2, fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>{pullHeadline(report)}</div>
        </div>
        <button onClick={onDismiss} title="Dismiss" aria-label="Dismiss pull report" style={{ background: 'none', border: 'none', color: 'var(--mid)', cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: 2 }}>×</button>
      </div>

      <dl style={{ display: 'grid', gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))`, borderTop: '1px solid var(--line)' }}>
        {stats.map((stat, i) => (
          <div key={stat.label} style={{ padding: '8px 12px', borderLeft: i ? '1px solid var(--line)' : 'none' }}>
            <dt style={{ fontSize: 10, color: 'var(--mid)' }}>{stat.label}</dt>
            <dd style={{ marginTop: 2, fontSize: 13, fontWeight: 700, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>{stat.value}</dd>
          </div>
        ))}
      </dl>

      {report.sections.map(section => (
        <Section key={section.key} section={section} total={sectionTotal(section)} />
      ))}

      {report.snapshotId && (
        <div style={{ borderTop: '1px solid var(--line)', padding: '8px 12px', fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>
          {report.needsReview ? 'Not what you expected? ' : ''}
          UISqueezy saved a snapshot before this pull. To undo it, open the project in UISqueezy and restore the snapshot from History.
        </div>
      )}
    </section>
  )
}
