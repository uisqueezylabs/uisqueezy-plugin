/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { StringText } from '@/utils/string/string.text'

describe('StringText.capitalize', () => {
  it('upper-cases only the first letter', () => {
    expect(StringText.capitalize('brand')).toBe('Brand')
    expect(StringText.capitalize('brandBlue')).toBe('BrandBlue')
  })

  it('returns an empty string unchanged', () => {
    expect(StringText.capitalize('')).toBe('')
  })
})

describe('StringText.plural', () => {
  it('picks the word for the count', () => {
    expect(StringText.plural(1, 'variable', 'variables')).toBe('1 variable')
    expect(StringText.plural(0, 'variable', 'variables')).toBe('0 variables')
    expect(StringText.plural(2, 'variable was', 'variables were')).toBe('2 variables were')
  })
})

describe('StringText.initial', () => {
  it('upper-cases the first letter, or falls back to ?', () => {
    expect(StringText.initial('brand')).toBe('B')
    expect(StringText.initial('')).toBe('?')
    expect(StringText.initial(null)).toBe('?')
    expect(StringText.initial(undefined)).toBe('?')
  })
})

describe('StringText.sentenceCase', () => {
  it('upper-cases the first letter and lower-cases the rest', () => {
    expect(StringText.sentenceCase('EDITOR')).toBe('Editor')
    expect(StringText.sentenceCase('pro')).toBe('Pro')
  })
})
