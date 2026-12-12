/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { EN } from '@/i18n/i18n'
import { buildLocalHomeAreas } from '@/screens/home/utils/local-home'
import type { IDesignTokensView, ITokenHealthReport } from '@/types'

const view = (variableCount: number): IDesignTokensView => ({
  projectId: 'figma-file',
  source: 'figma',
  fileName: 'Brand',
  generatedAt: '',
  collections: variableCount
    ? [{ id: 'c', name: 'Primitives', hiddenFromPublishing: false, linked: true, modes: [], variables: [] }]
    : [],
  textStyles: [],
  effectStyles: [],
  unsupported: [],
  deletedInUISqueezy: 0,
  variableCount,
  styleCount: 0,
})

const report = (error: number, warning: number, checkedTokens = 5): ITokenHealthReport => ({
  issues: [],
  counts: { error, warning, info: 3 },
  checkedTokens,
})

describe('buildLocalHomeAreas', () => {
  it('summarises the open file', () => {
    const areas = buildLocalHomeAreas(view(12), report(1, 2), 9, EN)
    expect(areas.tokens.statuses.map((status) => status.label)).toEqual(['12 tokens', '1 collection'])
    expect(areas.health.statuses).toEqual([{ label: '3 problems to look at', on: false }])
    expect(areas.export.statuses).toEqual([{ label: '9 formats', on: true }])
  })

  it('says when the file is empty or clean', () => {
    const empty = buildLocalHomeAreas(view(0), null, 9, EN)
    expect(empty.tokens.description).toMatch(/No variables in this file yet/)
    expect(empty.health.statuses[0]).toEqual({ label: 'Nothing to check yet', on: false })
    expect(buildLocalHomeAreas(view(4), report(0, 0), 9, EN).health.statuses[0]).toEqual({
      label: 'No problems found',
      on: true,
    })
  })
})
