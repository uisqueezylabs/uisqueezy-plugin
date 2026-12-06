// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IPullReportSummary } from '@/app/plugin/pull-report'
import type { IPushSummary } from '@/app/plugin/push/push'
import type { IPushReview } from '@/app/plugin/push/review'

export function pushSummary(overrides: Partial<IPushSummary> = {}): IPushSummary {
  return {
    created: 0,
    updated: 0,
    unchanged: 0,
    deleted: 0,
    codeSyntaxUpdated: 0,
    conflicts: [],
    conflictCount: 0,
    failures: [],
    failureCount: 0,
    warnings: [],
    unsupported: [],
    unsupportedCount: 0,
    unmapped: { tokens: 0, modeValues: 0 },
    deletedInUISqueezy: 0,
    ack: 'recorded',
    charged: false,
    stale: 0,
    outdated: 0,
    rejected: [],
    ...overrides,
  }
}

export function pushReview(overrides: Partial<IPushReview> = {}): IPushReview {
  return {
    projectId: 'p1',
    conflicts: [
      { tokenId: 't1', name: 'brand/primary', module: 'color', figmaValue: '#000', uisqueezyValue: '#111' },
      { tokenId: 't2', name: 'brand/secondary', module: 'color', figmaValue: '#222', uisqueezyValue: '#333' },
    ],
    deletions: [
      { figmaVariableId: 'v1', name: 'old/one', collectionName: 'Brand', since: null, referencedBy: 0 },
    ],
    needsLinking: false,
    variableCount: 10,
    ...overrides,
  }
}

export function pullReport(overrides: Partial<IPullReportSummary> = {}): IPullReportSummary {
  return {
    sent: 5,
    updated: 3,
    snapshotId: null,
    counts: {
      created: 1,
      linked: 2,
      updatedFromFigma: 3,
      keptLocal: 0,
      conflicts: 30,
      linkedWithDifference: 0,
      missingInFigma: 0,
      warnings: 4,
      modeAxes: 0,
    },
    sections: [],
    needsReview: false,
    ...overrides,
  }
}
