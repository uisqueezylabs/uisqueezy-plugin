/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/**
 * Turns a pull API response into the UI/notify summary. Stateless helpers live on the class.
 */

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
        title: PullReport.plural(conflicts.length, 'conflict', 'conflicts'),
        description: 'Changed in both Figma and UISqueezy since the last sync. The Figma value was applied.',
        tone: 'warning',
        items: PullReport.toItems(conflicts),
      })
    }
    if (linkedWithDifference.length) {
      sections.push({
        key: 'linkedWithDifference',
        title: PullReport.plural(linkedWithDifference.length, 'reference kept', 'references kept'),
        description:
          'These tokens reference another token in UISqueezy, while Figma has a fixed value. The reference was kept.',
        tone: 'info',
        items: PullReport.toItems(linkedWithDifference),
      })
    }
    if (missingInFigma.length) {
      sections.push({
        key: 'missingInFigma',
        title: PullReport.plural(missingInFigma.length, 'token missing in Figma', 'tokens missing in Figma'),
        description: 'Their Figma variables were deleted. The tokens stay in UISqueezy.',
        tone: 'info',
        items: PullReport.toItems(missingInFigma),
      })
    }
    if (keptLocal.length) {
      sections.push({
        key: 'keptLocal',
        title: PullReport.plural(keptLocal.length, 'local change kept', 'local changes kept'),
        description:
          'Changed only in UISqueezy since the last sync. The UISqueezy value was kept; sync to Figma to update the file.',
        tone: 'info',
        items: PullReport.toItems(keptLocal),
      })
    }
    if (warnings.length) {
      sections.push({
        key: 'warnings',
        title: PullReport.plural(warnings.length, 'warning', 'warnings'),
        description: 'Some values could not be applied as they are in Figma.',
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
    if (summary.updated === 0 && !summary.counts.created) return 'UISqueezy is already up to date with this file.'
    return `UISqueezy updated from Figma: ${PullReport.plural(summary.updated, 'token', 'tokens')} changed.`
  }

  private static list<T>(value: T[] | undefined): T[] {
    return Array.isArray(value) ? value : []
  }

  private static toItems(refs: IPullTokenRef[]): IPullReportItem[] {
    return refs.slice(0, PullReport.MAX_ITEMS).map((ref) => ({ label: ref.label || ref.tokenId, module: ref.module }))
  }

  private static plural(n: number, one: string, many: string): string {
    return `${n} ${n === 1 ? one : many}`
  }
}
