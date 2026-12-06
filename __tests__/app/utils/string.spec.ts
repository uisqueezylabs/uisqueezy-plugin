// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import { capitalize, initial, plural, sentenceCase } from '@/app/utils/string'

describe('capitalize', () => {
  it('upper-cases only the first letter', () => {
    expect(capitalize('brand')).toBe('Brand')
    expect(capitalize('brandBlue')).toBe('BrandBlue')
  })

  it('returns an empty string unchanged', () => {
    expect(capitalize('')).toBe('')
  })
})

describe('plural', () => {
  it('picks the word for the count', () => {
    expect(plural(1, 'variable', 'variables')).toBe('1 variable')
    expect(plural(0, 'variable', 'variables')).toBe('0 variables')
    expect(plural(2, 'variable was', 'variables were')).toBe('2 variables were')
  })
})

describe('initial', () => {
  it('upper-cases the first letter, or falls back to ?', () => {
    expect(initial('brand')).toBe('B')
    expect(initial('')).toBe('?')
    expect(initial(null)).toBe('?')
    expect(initial(undefined)).toBe('?')
  })
})

describe('sentenceCase', () => {
  it('upper-cases the first letter and lower-cases the rest', () => {
    expect(sentenceCase('EDITOR')).toBe('Editor')
    expect(sentenceCase('pro')).toBe('Pro')
  })
})
