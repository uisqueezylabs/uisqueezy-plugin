// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import { capitalize } from '@/app/utils/string'

describe('capitalize', () => {
  it('upper-cases only the first letter', () => {
    expect(capitalize('brand')).toBe('Brand')
    expect(capitalize('brandBlue')).toBe('BrandBlue')
  })

  it('returns an empty string unchanged', () => {
    expect(capitalize('')).toBe('')
  })
})
