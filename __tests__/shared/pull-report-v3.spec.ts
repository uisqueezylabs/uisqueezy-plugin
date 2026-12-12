/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { PullReport, PullReportV3 } from '@/shared'

describe('PullReportV3', () => {
  it('labels v3 ids with the Figma names that were sent and feeds the v2 summary', () => {
    const response = PullReportV3.toResponse(
      {
        updated: 3,
        snapshotId: 'snap-1',
        report: {
          schemaVersion: 3,
          created: ['tok-new'],
          updatedFromFigma: ['tok-blue'],
          conflicts: ['tok-blue'],
          missingInFigma: ['tok-gone'],
          warnings: [{ code: 'FIGMA_ALIAS_REMOTE', message: 'Library alias kept as value', figmaVariableId: 'V:x' }],
          tokenIds: { 'V:new': 'tok-new', 'V:blue': 'tok-blue' },
          styleIds: { 'S:h1': 'sty-h1' },
          styles: { created: ['sty-h1'] },
        },
      },
      [
        { figmaId: 'V:new', name: 'space/8', kind: 'FLOAT' },
        { figmaId: 'V:blue', name: 'color/blue/500', kind: 'COLOR' },
        { figmaId: 'S:h1', name: 'heading/h1', kind: 'Text style' },
      ],
    )

    expect(response.report?.created?.map((ref) => ref.label)).toEqual(['space/8', 'heading/h1'])
    expect(response.report?.conflicts?.[0]).toMatchObject({ label: 'color/blue/500', resolution: 'figma' })
    expect(response.report?.missingInFigma?.[0]).toMatchObject({ label: 'tok-gone', module: 'Token' })

    const summary = PullReport.summarize(response, 3)
    expect(summary).toMatchObject({ sent: 3, updated: 3, snapshotId: 'snap-1' })
    expect(summary.counts).toMatchObject({
      created: 2,
      updatedFromFigma: 1,
      conflicts: 1,
      missingInFigma: 1,
      warnings: 1,
    })
    expect(summary.needsReview).toBe(true)
  })

  it('an empty response is an uneventful pull', () => {
    const summary = PullReport.summarize(PullReportV3.toResponse(undefined, []), 0)
    expect(summary.counts.created).toBe(0)
    expect(summary.needsReview).toBe(false)
  })
})
