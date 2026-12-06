/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/**
 * Pull v2 response shapes (figma-pull-contract.md §4). Mirror FigmaSyncReport in
 * uisqueezy-backend/src/integrations/figma/sync/figma-sync.ts.
 */

export interface IPullTokenRef {
  tokenId: string
  module: string
  label: string
  figmaVariableId?: string
}

export interface IPullReport {
  schemaVersion: 1 | 2
  created: IPullTokenRef[]
  linked: IPullTokenRef[]
  linkedWithDifference: IPullTokenRef[]
  updatedFromFigma: IPullTokenRef[]
  keptLocal: IPullTokenRef[]
  conflicts: Array<IPullTokenRef & { resolution: 'figma' | 'local' }>
  missingInFigma: Array<IPullTokenRef & { since: string }>
  axes: {
    created: Array<{ axisKey: string; figmaCollectionId: string; modes: string[] }>
    merged: Array<{ axisKey: string; figmaCollectionId: string; collectionName: string }>
    archivedModes: Array<{ axisKey: string; modeKey: string }>
    restoredModes: Array<{ axisKey: string; modeKey: string }>
  }
  warnings: Array<{ code: string; message: string; tokenId?: string; figmaVariableId?: string }>
}

export interface IPullResponse {
  updated?: number
  snapshotId?: string
  report?: Partial<IPullReport>
}

export interface IPullReportItem {
  label: string
  module: string
}

export interface IPullReportSection {
  key: 'conflicts' | 'linkedWithDifference' | 'missingInFigma' | 'keptLocal' | 'warnings'
  title: string
  description: string
  tone: 'warning' | 'info'
  items: IPullReportItem[]
}

/** Sent to the UI with `pull-success`. Plain data: it crosses postMessage. */
export interface IPullReportSummary {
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
  sections: IPullReportSection[]
  /** True when a section suggests checking the result (and maybe undoing it). */
  needsReview: boolean
}
