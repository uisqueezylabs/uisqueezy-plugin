/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/**
 * Pull v2 response shapes, kept by hand in step with the backend's `FigmaSyncReport`.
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

/** Lists of a pull v3 report (UISqueezy variable or style ids). */
export interface IPullV3ReportLists {
  created?: string[]
  linked?: string[]
  updatedFromFigma?: string[]
  conflicts?: string[]
  missingInFigma?: string[]
}

/** Pull v3 response (`schemaVersion: 3`): ids instead of token refs, plus the Figma id maps. */
export interface IPullResponseV3 {
  updated?: number
  snapshotId?: string | null
  report?: IPullV3ReportLists & {
    schemaVersion?: 3
    unchanged?: number
    collections?: { created?: string[]; updated?: string[] }
    warnings?: Array<{ code: string; message: string; figmaVariableId?: string; figmaStyleId?: string }>
    tokenIds?: Record<string, string>
    styleIds?: Record<string, string>
    styles?: IPullV3ReportLists & { unchanged?: number }
  }
}

/** Figma names of what the plugin sent, to label the ids of a v3 report. */
export interface IPullV3SentItem {
  figmaId: string
  name: string
  kind: string
}
