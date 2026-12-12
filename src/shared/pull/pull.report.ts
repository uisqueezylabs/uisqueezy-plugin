/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/**
 * Turns a pull API response into the UI/notify summary. Stateless helpers live on the class.
 */

import { CURRENT } from '@/i18n/i18n'
import { SyncResultText } from '../messages'
import type {
  IPullReportItem,
  IPullReportSection,
  IPullReportSummary,
  IPullResponse,
  IPullTokenRef,
} from './interfaces'

export class PullReport {
  /** Lists in the UI are capped; the counts stay exact. */
  static readonly MAX_ITEMS = 25

  static summarize(response: IPullResponse | null | undefined, sent: number): IPullReportSummary {
    const report = response?.report ?? {}
    const conflicts = PullReport.list(report.conflicts)
    const linkedWithDifference = PullReport.list(report.linkedWithDifference)
    const missingInFigma = PullReport.list(report.missingInFigma)
    const keptLocal = PullReport.list(report.keptLocal)
    const warnings = PullReport.list(report.warnings)
    const axes = report.axes

    const sections: IPullReportSection[] = []
    if (conflicts.length) {
      sections.push({
        key: 'conflicts',
        title: CURRENT.tn('messages.pull.conflicts', conflicts.length),
        description: CURRENT.t('messages.pull.conflictsInfo'),
        tone: 'warning',
        items: PullReport.toItems(conflicts),
      })
    }
    if (linkedWithDifference.length) {
      sections.push({
        key: 'linkedWithDifference',
        title: CURRENT.tn('messages.pull.referencesKept', linkedWithDifference.length),
        description: CURRENT.t('messages.pull.referencesKeptInfo'),
        tone: 'info',
        items: PullReport.toItems(linkedWithDifference),
      })
    }
    if (missingInFigma.length) {
      sections.push({
        key: 'missingInFigma',
        title: CURRENT.tn('messages.pull.missing', missingInFigma.length),
        description: CURRENT.t('messages.pull.missingInfo'),
        tone: 'info',
        items: PullReport.toItems(missingInFigma),
      })
    }
    if (keptLocal.length) {
      sections.push({
        key: 'keptLocal',
        title: CURRENT.tn('messages.pull.keptLocal', keptLocal.length),
        description: CURRENT.t('messages.pull.keptLocalInfo'),
        tone: 'info',
        items: PullReport.toItems(keptLocal),
      })
    }
    if (warnings.length) {
      sections.push({
        key: 'warnings',
        title: CURRENT.tn('messages.pull.warnings', warnings.length),
        description: CURRENT.t('messages.pull.warningsInfo'),
        tone: 'warning',
        items: warnings.slice(0, PullReport.MAX_ITEMS).map((warning) => ({
          label: warning.message || warning.code,
          module: SyncResultText.warningTag(warning.code),
        })),
      })
    }

    return {
      sent,
      updated: typeof response?.updated === 'number' ? response.updated : 0,
      snapshotId: response?.snapshotId ?? null,
      counts: {
        created: PullReport.list(report.created).length,
        linked: PullReport.list(report.linked).length,
        updatedFromFigma: PullReport.list(report.updatedFromFigma).length,
        keptLocal: keptLocal.length,
        conflicts: conflicts.length,
        linkedWithDifference: linkedWithDifference.length,
        missingInFigma: missingInFigma.length,
        warnings: warnings.length,
        modeAxes: PullReport.list(axes?.created).length + PullReport.list(axes?.merged).length,
      },
      sections,
      needsReview: conflicts.length + linkedWithDifference.length + missingInFigma.length + warnings.length > 0,
    }
  }

  /** One line for figma.notify and the success notice. */
  static headline(summary: IPullReportSummary): string {
    if (summary.updated === 0 && !summary.counts.created) return CURRENT.t('messages.pull.upToDate')
    return CURRENT.tn('messages.pull.updated', summary.updated)
  }

  private static list<T>(value: T[] | undefined): T[] {
    return Array.isArray(value) ? value : []
  }

  private static toItems(refs: IPullTokenRef[]): IPullReportItem[] {
    return refs.slice(0, PullReport.MAX_ITEMS).map((ref) => ({ label: ref.label || ref.tokenId, module: ref.module }))
  }
}
