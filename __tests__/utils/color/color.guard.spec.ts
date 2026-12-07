/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { ColorGuard } from '@/utils/color/color.guard'

describe('ColorGuard.isHex', () => {
  it('accepts 3, 6 and 8 digit hex values in any case', () => {
    for (const value of ['#fff', '#A1B2C3', '#a1b2c3ff']) expect(ColorGuard.isHex(value)).toBe(true)
  })

  it('rejects other strings, other lengths and empty values', () => {
    for (const value of ['fff', '#ffff', '#ggg', 'rgb(0,0,0)', '', null, undefined])
      expect(ColorGuard.isHex(value)).toBe(false)
  })
})
