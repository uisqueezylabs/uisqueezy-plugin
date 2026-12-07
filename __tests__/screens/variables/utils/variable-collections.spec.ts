/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import {
  buildCollections,
  buildColorGroups,
  buildTypographySubGroups,
  COLOR_GROUPS,
  isScaleCollection,
} from '@/screens/variables/utils/variable-collections'
import type { ITokenResponse } from '@/types'
import { emptyTokenResponse } from '@/utils/tokens'

const color = (hex: string) => ({ hex, number: 500, hsl: { h: 0, s: 0, l: 0 } })
const item = (name: string, value = '1') => ({ name, value })

function tokens(overrides: Partial<ITokenResponse> = {}): ITokenResponse {
  return { ...emptyTokenResponse('Acme'), ...overrides }
}

describe('buildCollections', () => {
  it('lists every module in display order with its count', () => {
    const collections = buildCollections(
      tokens({
        palette: [color('#000')],
        colorGroups: { brand: [color('#111'), color('#222')] },
        spacing: [item('s1'), item('s2')],
      }),
    )

    expect(collections.map((collection) => collection.key)).toEqual([
      'colors',
      'typography',
      'radii',
      'spacing',
      'shadow',
      'size',
      'breakpoint',
      'zIndices',
    ])
    expect(collections[0].count).toBe(3)
    expect(collections.find((collection) => collection.key === 'spacing')?.count).toBe(2)
    expect(collections.find((collection) => collection.key === 'radii')?.label).toBe('Border Radius')
  })
})

describe('buildColorGroups', () => {
  it('lists semantic groups first, then named groups with a capitalized label and middle swatch', () => {
    const groups = buildColorGroups(
      tokens({
        colorGroups: { brand: [color('#100'), color('#200'), color('#300')] },
      }),
      '',
    )

    expect(groups.slice(0, COLOR_GROUPS.length).map((group) => group.label)).toEqual([
      'Primary',
      'Success',
      'Warning',
      'Info',
      'Error',
    ])
    expect(groups[COLOR_GROUPS.length]).toMatchObject({ key: 'colorGroup-brand', label: 'Brand', color: '#200' })
  })

  it('filters entries by the query', () => {
    const groups = buildColorGroups(tokens({ palette: [color('#abcdef'), color('#123456')] }), 'abc')

    expect(groups[0].entries).toEqual([color('#abcdef')])
  })
})

describe('buildTypographySubGroups', () => {
  it('drops empty sections and lists body and heading families after the family list', () => {
    const groups = buildTypographySubGroups({
      fontFamilyBody: 'Inter',
      fontFamilyHeading: '',
      fontFamilyList: [item('font-family/mono', 'Mono')],
      base: [],
      fontSizeHeading: [item('h1')],
      fontSizeBody: [],
      letterSpacing: [],
      lineHeight: [],
      customTokens: [],
    })

    expect(groups.map((group) => group.key)).toEqual(['font-family', 'font-size-heading'])
    expect(groups[0].items.map((entry) => entry.name)).toEqual(['font-family/mono', 'font-family/body'])
  })
})

describe('isScaleCollection', () => {
  it('is true only for single-list modules', () => {
    expect(isScaleCollection('spacing')).toBe(true)
    expect(isScaleCollection('colors')).toBe(false)
    expect(isScaleCollection('typography')).toBe(false)
  })
})
