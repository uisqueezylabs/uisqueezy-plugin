// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import type { ITypographyTokens } from '@/app/types'
import { filterColors, filterTypography, filterVariables, matchesQuery } from '@/app/screens/variables/utils/token-filters'

const color = (hex: string, name?: string) => ({ hex, name, number: 500, hsl: { h: 0, s: 0, l: 0 } })

const typography: ITypographyTokens = {
  fontFamilyBody: 'Inter',
  fontFamilyHeading: 'Manrope',
  base: [{ name: 'base', value: '16px' }],
  fontSizeHeading: [{ name: 'h1', value: '32px' }],
  fontSizeBody: [],
  letterSpacing: [],
  lineHeight: [],
  customTokens: [],
}

describe('matchesQuery', () => {
  it('matches any value case-insensitively', () => {
    expect(matchesQuery('PRI', 'primary', 'x')).toBe(true)
    expect(matchesQuery('500', 'a', 500)).toBe(true)
    expect(matchesQuery('zzz', 'a', undefined)).toBe(false)
  })

  it('matches everything for an empty query', () => {
    expect(matchesQuery('', 'a')).toBe(true)
  })
})

describe('filterVariables', () => {
  const items = [{ name: 'space-1', value: '4px' }, { name: 'space-2', value: '8px' }]

  it('filters by name or value', () => {
    expect(filterVariables(items, '8px')).toEqual([items[1]])
    expect(filterVariables(items, 'space-1')).toEqual([items[0]])
  })

  it('returns everything for a blank query and an empty list for missing items', () => {
    expect(filterVariables(items, '  ')).toBe(items)
    expect(filterVariables(undefined, 'x')).toEqual([])
  })
})

describe('filterColors', () => {
  it('keeps the whole group when the group label matches', () => {
    const entries = [color('#0f0'), color('#0a0')]

    expect(filterColors(entries, 'success', 'Success')).toEqual(entries)
  })

  it('matches name and hex', () => {
    const entries = [color('#ff0000', 'red'), color('#0000ff', 'blue')]

    expect(filterColors(entries, 'blue', 'Primary')).toEqual([entries[1]])
    expect(filterColors(entries, 'ff0000', 'Primary')).toEqual([entries[0]])
  })
})

describe('filterTypography', () => {
  it('returns null without typography and the same object for an empty query', () => {
    expect(filterTypography(null, 'x')).toBeNull()
    expect(filterTypography(typography, '')).toBe(typography)
  })

  it('blanks font families that do not match and filters the lists', () => {
    const filtered = filterTypography(typography, 'heading')

    expect(filtered?.fontFamilyHeading).toBe('Manrope')
    expect(filtered?.fontFamilyBody).toBe('')
    expect(filtered?.base).toEqual([])
  })

  it('matches lists by value', () => {
    expect(filterTypography(typography, '32px')?.fontSizeHeading).toEqual([{ name: 'h1', value: '32px' }])
  })
})
