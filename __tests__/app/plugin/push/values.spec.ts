// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import { formatPullValue, hexToRgba, rgbaToHex, sameFigmaValue, samePullValue, toFigmaValue } from '@/app/plugin/push/values'

describe('push values', () => {
  it('formats Figma values in the pull format', () => {
    expect(formatPullValue({ r: 0.2314, g: 0.5098, b: 0.9647, a: 1 }, 'hex')).toBe('#3b82f6')
    expect(formatPullValue({ r: 1, g: 1, b: 1, a: 0.5 }, 'hex')).toBe('#ffffff80')
    expect(formatPullValue(24, 'px')).toBe('24px')
    expect(formatPullValue(1.23456, 'number')).toBe('1.2346')
    expect(formatPullValue('Inter, sans-serif', 'string')).toBe('Inter, sans-serif')
    expect(formatPullValue('24', 'px')).toBeNull()
  })

  it('compares like the backend: hex case-insensitive, alpha ±1/255, numbers ±0.0001', () => {
    expect(samePullValue('#3B82F6', '#3b82f6')).toBe(true)
    expect(samePullValue('#3b82f680', '#3b82f681')).toBe(true)
    expect(samePullValue('#3b82f680', '#3b82f690')).toBe(false)
    expect(samePullValue('16px', '16.00004px')).toBe(true)
    expect(samePullValue('16px', '16.1px')).toBe(false)
    expect(samePullValue('16px', 16)).toBe(true)
    expect(samePullValue('Inter', 'Inter ')).toBe(true)
  })

  it('round-trips hex and checks value types', () => {
    expect(rgbaToHex(hexToRgba('#1e3a8a80')!)).toBe('#1e3a8a80')
    expect(hexToRgba('blue')).toBeNull()
    expect(toFigmaValue({ r: 1, g: 0, b: 0, a: 1 }, 'FLOAT')).toBeNull()
    expect(toFigmaValue(4, 'FLOAT')).toBe(4)
    expect(toFigmaValue({ r: 1, g: 0, b: 0 } as never, 'COLOR')).toEqual({ r: 1, g: 0, b: 0, a: 1 })
    expect(sameFigmaValue({ r: 1, g: 0, b: 0, a: 1 }, { r: 1, g: 0, b: 0.001, a: 1 })).toBe(true)
  })
})
