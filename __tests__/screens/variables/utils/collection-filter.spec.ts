/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { filterableCollections, filterTokensByCollection } from '@/screens/variables/utils/collection-filter'
import type { IFigmaVariableCollectionSummary, ITokenResponse } from '@/types'
import { emptyTokenResponse } from '@/utils/tokens'

const color = (id: string | undefined, hex: string) => ({ id, hex, number: 500, hsl: { h: 0, s: 0, l: 0 } })

const collection = (id: string, tokenIds?: string[]): IFigmaVariableCollectionSummary => ({
  id,
  figmaCollectionId: `VariableCollectionId:${id}`,
  name: id,
  tokenCount: tokenIds?.length ?? 0,
  variableCount: 0,
  defaultModeId: null,
  modes: [],
  lastPulledAt: null,
  metadata: {},
  tokenIds,
})

function tokens(): ITokenResponse {
  return {
    ...emptyTokenResponse('Acme'),
    palette: [color('brand-a', '#111111'), color('brand-b', '#222222'), color(undefined, '#333333')],
    colorGroups: { lime: [color('lime-a', '#00ff00')], neutral: [color('gray-b', '#999999')] },
    spacing: [
      { id: 'space-a', name: 'space/1', value: '4px' },
      { id: 'space-b', name: 'space/2', value: '8px' },
    ],
    typography: {
      fontFamilyBody: 'Inter',
      fontFamilyHeading: 'Inter',
      base: [],
      fontSizeHeading: [{ id: 'h1-a', name: 'h1', value: '32px' }],
      fontSizeBody: [],
      letterSpacing: [],
      lineHeight: [],
      customTokens: [{ id: 'custom-b', name: 'display', value: '48px' }],
    },
  }
}

describe('filterableCollections', () => {
  it('lists only collections with linked tokens', () => {
    const result = filterableCollections([collection('a', ['x']), collection('b', []), collection('c')])

    expect(result.map((item) => item.id)).toEqual(['a'])
  })

  it('returns an empty list without collections', () => {
    expect(filterableCollections(undefined)).toEqual([])
  })
})

describe('filterTokensByCollection', () => {
  it('returns the same tokens without a filter', () => {
    const input = tokens()

    expect(filterTokensByCollection(input, null)).toBe(input)
  })

  it('keeps only the tokens linked to the collection', () => {
    const result = filterTokensByCollection(tokens(), new Set(['brand-a', 'lime-a', 'space-b', 'h1-a']))

    expect(result.palette.map((entry) => entry.hex)).toEqual(['#111111'])
    expect(result.colorGroups).toEqual({ lime: [color('lime-a', '#00ff00')] })
    expect(result.spacing.map((item) => item.name)).toEqual(['space/2'])
    expect(result.typography?.fontSizeHeading.map((item) => item.name)).toEqual(['h1'])
    expect(result.typography?.customTokens).toEqual([])
    expect(result.typography?.fontFamilyBody).toBe('')
  })

  it('drops tokens without an id while a filter is active', () => {
    const result = filterTokensByCollection(tokens(), new Set(['unknown']))

    expect(result.palette).toEqual([])
    expect(result.colorGroups).toEqual({})
    expect(result.projectName).toBe('Acme')
  })
})
