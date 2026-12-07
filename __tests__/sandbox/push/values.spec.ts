/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { VariableValueCodec } from '@sandbox/push'
import { describe, expect, it } from 'vitest'

describe('push values', () => {
  it('formats Figma values in the pull format', () => {
    expect(VariableValueCodec.formatPullValue({ r: 0.2314, g: 0.5098, b: 0.9647, a: 1 }, 'hex')).toBe('#3b82f6')
    expect(VariableValueCodec.formatPullValue({ r: 1, g: 1, b: 1, a: 0.5 }, 'hex')).toBe('#ffffff80')
    expect(VariableValueCodec.formatPullValue(24, 'px')).toBe('24px')
    expect(VariableValueCodec.formatPullValue(1.23456, 'number')).toBe('1.2346')
    expect(VariableValueCodec.formatPullValue('Inter, sans-serif', 'string')).toBe('Inter, sans-serif')
    expect(VariableValueCodec.formatPullValue('24', 'px')).toBeNull()
  })

  it('compares like the backend: hex case-insensitive, alpha ±1/255, numbers ±0.0001', () => {
    expect(VariableValueCodec.samePullValue('#3B82F6', '#3b82f6')).toBe(true)
    expect(VariableValueCodec.samePullValue('#3b82f680', '#3b82f681')).toBe(true)
    expect(VariableValueCodec.samePullValue('#3b82f680', '#3b82f690')).toBe(false)
    expect(VariableValueCodec.samePullValue('16px', '16.00004px')).toBe(true)
    expect(VariableValueCodec.samePullValue('16px', '16.1px')).toBe(false)
    expect(VariableValueCodec.samePullValue('16px', 16)).toBe(true)
    expect(VariableValueCodec.samePullValue('Inter', 'Inter ')).toBe(true)
  })

  it('round-trips hex and checks value types', () => {
    expect(VariableValueCodec.rgbaToHex(VariableValueCodec.hexToRgba('#1e3a8a80')!)).toBe('#1e3a8a80')
    expect(VariableValueCodec.hexToRgba('blue')).toBeNull()
    expect(VariableValueCodec.toFigmaValue({ r: 1, g: 0, b: 0, a: 1 }, 'FLOAT')).toBeNull()
    expect(VariableValueCodec.toFigmaValue(4, 'FLOAT')).toBe(4)
    expect(VariableValueCodec.toFigmaValue({ r: 1, g: 0, b: 0 } as never, 'COLOR')).toEqual({ r: 1, g: 0, b: 0, a: 1 })
    expect(VariableValueCodec.sameFigmaValue({ r: 1, g: 0, b: 0, a: 1 }, { r: 1, g: 0, b: 0.001, a: 1 })).toBe(true)
  })
})
