/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { colorEntryKey, colorEntryLabel, isNamedColorEntry } from '@/screens/variables/utils/color-entry'
import type { IColorEntry } from '@/types'

const hsl = { h: 0, s: 0, l: 0 }

describe('color entry', () => {
  it('shows a color without a tone number under its Figma name', () => {
    const entry: IColorEntry = { id: 'token-1', hex: '#000000', number: 0, hsl, name: 'color/primary' }

    expect(isNamedColorEntry(entry)).toBe(true)
    expect(colorEntryLabel('color', entry)).toBe('color/primary')
    expect(colorEntryKey(entry)).toBe('token-1')
  })

  it('keeps group and tone for a numbered color', () => {
    const entry: IColorEntry = { hex: '#000000', number: 500, hsl, name: 'color/blue/500' }

    expect(isNamedColorEntry(entry)).toBe(false)
    expect(colorEntryLabel('blue', entry)).toBe('blue/500')
    expect(colorEntryKey(entry)).toBe('number:500')
  })

  it('keys named colors without an id by name so they do not collide', () => {
    const first: IColorEntry = { hex: '#000000', number: 0, hsl, name: 'color/primary' }
    const second: IColorEntry = { hex: '#ffffff', number: 0, hsl, name: 'color/secondary' }

    expect(colorEntryKey(first)).not.toBe(colorEntryKey(second))
  })
})
