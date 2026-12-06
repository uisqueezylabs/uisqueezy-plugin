// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import { isHexColor } from '@/utils/color'

describe('isHexColor', () => {
  it('accepts 3, 6 and 8 digit hex values in any case', () => {
    for (const value of ['#fff', '#A1B2C3', '#a1b2c3ff']) expect(isHexColor(value)).toBe(true)
  })

  it('rejects other strings, other lengths and empty values', () => {
    for (const value of ['fff', '#ffff', '#ggg', 'rgb(0,0,0)', '', null, undefined])
      expect(isHexColor(value)).toBe(false)
  })
})
