// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * Pull v2 response (figma-pull-contract.md §4) and the short summary the plugin shows after a
 * pull. Shapes mirror FigmaSyncReport in uisqueezy-backend/src/integrations/figma/sync/figma-sync.ts.
 */

import { warningTag } from './messages'

export interface PullTokenRef {
  tokenId: string
  module: string
  label: string
  figmaVariableId?: string
}

export interface PullReport {
  schemaVersion: 1 | 2
  created: PullTokenRef[]
  linked: PullTokenRef[]
  linkedWithDifference: PullTokenRef[]
  updatedFromFigma: PullTokenRef[]
  keptLocal: PullTokenRef[]
  conflicts: Array<PullTokenRef & { resolution: 'figma' | 'local' }>
  missingInFigma: Array<PullTokenRef & { since: string }>
  axes: {
    created: Array<{ axisKey: string; figmaCollectionId: string; modes: string[] }>
    merged: Array<{ axisKey: string; figmaCollectionId: string; collectionName: string }>
    archivedModes: Array<{ axisKey: string; modeKey: string }>
    restoredModes: Array<{ axisKey: string; modeKey: string }>
  }
  warnings: Array<{ code: string; message: string; tokenId?: string; figmaVariableId?: string }>
}

export interface PullResponse {
  updated?: number
  snapshotId?: string
  report?: Partial<PullReport>
}

export interface PullReportItem {
  label: string
  module: string
}

export interface PullReportSection {
  key: 'conflicts' | 'linkedWithDifference' | 'missingInFigma' | 'keptLocal' | 'warnings'
  title: string
  description: string
  tone: 'warning' | 'info'
  items: PullReportItem[]
}

/** Sent to the UI with `pull-success`. Plain data: it crosses postMessage. */
export interface PullReportSummary {
  /** Variables the plugin sent. */
  sent: number
  /** Tokens UISqueezy changed (backend `updated`). */
  updated: number
  snapshotId: string | null
  counts: {
    created: number
    linked: number
    updatedFromFigma: number
    keptLocal: number
    conflicts: number
    linkedWithDifference: number
    missingInFigma: number
    warnings: number
    modeAxes: number
  }
  /** Things the user should look at; empty when the pull was uneventful. */
  sections: PullReportSection[]
  /** True when a section suggests checking the result (and maybe undoing it). */
  needsReview: boolean
}

/** Lists in the UI are capped; the counts stay exact. */
export const MAX_REPORT_ITEMS = 25

const list = <T>(value: T[] | undefined): T[] => (Array.isArray(value) ? value : [])

const toItems = (refs: PullTokenRef[]): PullReportItem[] =>
  refs.slice(0, MAX_REPORT_ITEMS).map(ref => ({ label: ref.label || ref.tokenId, module: ref.module }))

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function summarizePullResponse(response: PullResponse | null | undefined, sent: number): PullReportSummary {
  const report = response?.report ?? {}
  const conflicts = list(report.conflicts)
  const linkedWithDifference = list(report.linkedWithDifference)
  const missingInFigma = list(report.missingInFigma)
  const keptLocal = list(report.keptLocal)
  const warnings = list(report.warnings)
  const axes = report.axes

  const sections: PullReportSection[] = []
  if (conflicts.length) {
    sections.push({
      key: 'conflicts',
      title: plural(conflicts.length, 'conflict', 'conflicts'),
      description: 'Changed in both Figma and UISqueezy since the last sync. The Figma value was applied.',
      tone: 'warning',
      items: toItems(conflicts),
    })
  }
  if (linkedWithDifference.length) {
    sections.push({
      key: 'linkedWithDifference',
      title: plural(linkedWithDifference.length, 'reference kept', 'references kept'),
      description: 'These tokens reference another token in UISqueezy, while Figma has a fixed value. The reference was kept.',
      tone: 'info',
      items: toItems(linkedWithDifference),
    })
  }
  if (missingInFigma.length) {
    sections.push({
      key: 'missingInFigma',
      title: plural(missingInFigma.length, 'token missing in Figma', 'tokens missing in Figma'),
      description: 'Their Figma variables were deleted. The tokens stay in UISqueezy.',
      tone: 'info',
      items: toItems(missingInFigma),
    })
  }
  if (keptLocal.length) {
    sections.push({
      key: 'keptLocal',
      title: plural(keptLocal.length, 'local change kept', 'local changes kept'),
      description: 'Changed only in UISqueezy since the last sync. The UISqueezy value was kept; sync to Figma to update the file.',
      tone: 'info',
      items: toItems(keptLocal),
    })
  }
  if (warnings.length) {
    sections.push({
      key: 'warnings',
      title: plural(warnings.length, 'warning', 'warnings'),
      description: 'Some values could not be applied as they are in Figma.',
      tone: 'warning',
      // The detail (token or mode name) is in the server's English message; the tag comes from the code.
      items: warnings.slice(0, MAX_REPORT_ITEMS).map(warning => ({ label: warning.message || warning.code, module: warningTag(warning.code) })),
    })
  }

  return {
    sent,
    updated: typeof response?.updated === 'number' ? response.updated : 0,
    snapshotId: response?.snapshotId ?? null,
    counts: {
      created: list(report.created).length,
      linked: list(report.linked).length,
      updatedFromFigma: list(report.updatedFromFigma).length,
      keptLocal: keptLocal.length,
      conflicts: conflicts.length,
      linkedWithDifference: linkedWithDifference.length,
      missingInFigma: missingInFigma.length,
      warnings: warnings.length,
      modeAxes: list(axes?.created).length + list(axes?.merged).length,
    },
    sections,
    needsReview: conflicts.length + linkedWithDifference.length + missingInFigma.length + warnings.length > 0,
  }
}

/** One line for figma.notify and the success notice. */
export function pullHeadline(summary: PullReportSummary): string {
  if (summary.updated === 0 && !summary.counts.created) return 'UISqueezy is already up to date with this file.'
  return `UISqueezy updated from Figma: ${plural(summary.updated, 'token', 'tokens')} changed.`
}
