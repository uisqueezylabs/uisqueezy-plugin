// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IPullReportItem, IPullReportSection, IPullReportSummary } from '@/app/plugin/pull-report'
import type { IHomeStat } from '@/app/screens/home/types'

export const PULL_MODULE_LABELS: Record<string, string> = {
  color: 'Color',
  typography: 'Typography',
  spacing: 'Spacing',
  size: 'Size',
  radii: 'Radius',
  shadow: 'Shadow',
  breakpoint: 'Breakpoint',
  zIndex: 'Z-index',
}

/** Warnings carry their own text in `module`; other sections show the module label. */
export function pullItemModuleLabel(section: IPullReportSection, item: IPullReportItem): string {
  return section.key === 'warnings' ? item.module : PULL_MODULE_LABELS[item.module] ?? item.module
}

export function pullReportStats(report: IPullReportSummary): IHomeStat[] {
  return [
    { label: 'Changed', value: report.updated },
    { label: 'New tokens', value: report.counts.created },
    { label: 'Linked', value: report.counts.linked },
    ...(report.counts.modeAxes ? [{ label: 'Mode sets', value: report.counts.modeAxes }] : []),
  ]
}

/** The exact item count of a section; its `items` list is capped. */
export function pullSectionTotal(report: IPullReportSummary, section: IPullReportSection): number {
  return section.key === 'warnings' ? report.counts.warnings : report.counts[section.key]
}
