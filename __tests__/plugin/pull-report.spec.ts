// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { type IPullResponse, MAX_REPORT_ITEMS, pullHeadline, summarizePullResponse } from '@plugin/pull-report'
import { describe, expect, it } from 'vitest'

const ref = (label: string, module = 'spacing') => ({
  tokenId: `t-${label}`,
  module,
  label,
  figmaVariableId: `V:${label}`,
})

const response: IPullResponse = {
  updated: 12,
  snapshotId: 'snap-1',
  report: {
    schemaVersion: 2,
    created: [ref('space-xl')],
    linked: [ref('space-m'), ref('space-s')],
    linkedWithDifference: [ref('accent', 'color')],
    updatedFromFigma: [ref('space-l')],
    keptLocal: [],
    conflicts: [{ ...ref('space-m'), resolution: 'figma' }],
    missingInFigma: [{ ...ref('space-xs'), since: '2026-11-24T18:12:00.000Z' }],
    axes: {
      created: [{ axisKey: 'theme', figmaCollectionId: 'C:1', modes: ['default', 'dark'] }],
      merged: [],
      archivedModes: [],
      restoredModes: [],
    },
    warnings: [{ code: 'FIGMA_ALIAS_UNLINKED', message: 'Alias target is not linked' }],
  },
}

describe('pull report summary', () => {
  it('counts every list and orders the sections by importance', () => {
    const summary = summarizePullResponse(response, 40)

    expect(summary).toMatchObject({
      sent: 40,
      updated: 12,
      snapshotId: 'snap-1',
      needsReview: true,
      counts: {
        created: 1,
        linked: 2,
        updatedFromFigma: 1,
        conflicts: 1,
        linkedWithDifference: 1,
        missingInFigma: 1,
        warnings: 1,
        modeAxes: 1,
      },
    })
    expect(summary.sections.map((section) => section.key)).toEqual([
      'conflicts',
      'linkedWithDifference',
      'missingInFigma',
      'warnings',
    ])
    expect(summary.sections[0]).toMatchObject({ title: '1 conflict', items: [{ label: 'space-m', module: 'spacing' }] })
  })

  it('caps long lists but keeps the exact count', () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ ...ref(`t${i}`), resolution: 'figma' as const }))
    const summary = summarizePullResponse({ updated: 40, report: { conflicts: many } }, 40)

    expect(summary.counts.conflicts).toBe(40)
    expect(summary.sections[0].items).toHaveLength(MAX_REPORT_ITEMS)
    expect(summary.sections[0].title).toBe('40 conflicts')
  })

  it('handles a response without a report (v1 or legacy endpoint)', () => {
    const summary = summarizePullResponse(undefined, 5)

    expect(summary).toMatchObject({ sent: 5, updated: 0, snapshotId: null, sections: [], needsReview: false })
    expect(pullHeadline(summary)).toBe('UISqueezy is already up to date with this file.')
  })

  it('writes a headline with the number of changed tokens', () => {
    expect(pullHeadline(summarizePullResponse({ updated: 1 }, 1))).toBe(
      'UISqueezy updated from Figma: 1 token changed.',
    )
    expect(pullHeadline(summarizePullResponse(response, 40))).toBe('UISqueezy updated from Figma: 12 tokens changed.')
  })

  it('keptLocal is information, not something to review', () => {
    const summary = summarizePullResponse({ updated: 0, report: { keptLocal: [ref('space-m')] } }, 3)

    expect(summary.sections.map((section) => section.key)).toEqual(['keptLocal'])
    expect(summary.needsReview).toBe(false)
  })
})
