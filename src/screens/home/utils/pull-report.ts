/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT, type ITranslate } from '@/i18n'
import type { IPullReportItem, IPullReportSection, IPullReportSummary } from '@/shared'
import type { IStatItem } from '@/types'

const PULL_MODULES = ['color', 'typography', 'spacing', 'size', 'radii', 'shadow', 'breakpoint', 'zIndex'] as const
type PullModule = (typeof PULL_MODULES)[number]

/** Module label of a pulled token (Color, Radius…); unknown modules show their raw name. */
export function pullModuleLabel(module: string, { t }: ITranslate = CURRENT): string {
  return (PULL_MODULES as readonly string[]).includes(module) ? t(`pullReport.modules.${module as PullModule}`) : module
}

/** Warnings carry their own text in `module`; other sections show the module label. */
export function pullItemModuleLabel(
  section: IPullReportSection,
  item: IPullReportItem,
  i18n: ITranslate = CURRENT,
): string {
  return section.key === 'warnings' ? item.module : pullModuleLabel(item.module, i18n)
}

export function pullReportStats(report: IPullReportSummary, { t }: ITranslate = CURRENT): IStatItem[] {
  return [
    { label: t('pullReport.stats.changed'), value: report.updated },
    { label: t('pullReport.stats.created'), value: report.counts.created },
    { label: t('pullReport.stats.linked'), value: report.counts.linked },
    ...(report.counts.modeAxes ? [{ label: t('pullReport.stats.modeAxes'), value: report.counts.modeAxes }] : []),
  ]
}

/** The exact item count of a section; its `items` list is capped. */
export function pullSectionTotal(report: IPullReportSummary, section: IPullReportSection): number {
  return section.key === 'warnings' ? report.counts.warnings : report.counts[section.key]
}
