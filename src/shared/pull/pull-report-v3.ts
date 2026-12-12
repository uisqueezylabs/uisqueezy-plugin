/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPullResponse, IPullResponseV3, IPullTokenRef, IPullV3ReportLists, IPullV3SentItem } from './interfaces'

/**
 * Turns a pull v3 response into the v2 report shape `PullReport` summarizes. v3 lists UISqueezy
 * ids; they are labelled with the Figma names the plugin sent (via `tokenIds` / `styleIds`).
 */
export class PullReportV3 {
  static toResponse(response: IPullResponseV3 | null | undefined, sent: readonly IPullV3SentItem[]): IPullResponse {
    const report = response?.report ?? {}
    const sentById = new Map(sent.map((item) => [item.figmaId, item]))
    const labels = new Map<string, { label: string; module: string; figmaId: string }>()
    for (const [figmaId, id] of [...Object.entries(report.tokenIds ?? {}), ...Object.entries(report.styleIds ?? {})]) {
      const item = sentById.get(figmaId)
      if (item) labels.set(id, { label: item.name, module: item.kind, figmaId })
    }

    const refs = (variables: string[] | undefined, styles: string[] | undefined): IPullTokenRef[] =>
      [...(variables ?? []), ...(styles ?? [])].map((id) => {
        const known = labels.get(id)
        return known
          ? { tokenId: id, label: known.label, module: known.module, figmaVariableId: known.figmaId }
          : { tokenId: id, label: id, module: 'Token' }
      })
    const styles: IPullV3ReportLists = report.styles ?? {}

    return {
      updated: response?.updated,
      snapshotId: response?.snapshotId ?? undefined,
      report: {
        created: refs(report.created, styles.created),
        linked: refs(report.linked, styles.linked),
        updatedFromFigma: refs(report.updatedFromFigma, styles.updatedFromFigma),
        conflicts: refs(report.conflicts, styles.conflicts).map((ref) => ({ ...ref, resolution: 'figma' as const })),
        missingInFigma: refs(report.missingInFigma, styles.missingInFigma).map((ref) => ({ ...ref, since: '' })),
        warnings: (report.warnings ?? []).map((warning) => ({
          code: warning.code,
          message: warning.message,
          ...(warning.figmaVariableId ? { figmaVariableId: warning.figmaVariableId } : {}),
        })),
      },
    }
  }
}
