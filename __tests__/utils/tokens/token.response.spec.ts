/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import type { IColorEntry, IVariableItem } from '@/types'
import { TokenResponse } from '@/utils/tokens/token.response'

const color = (hex: string): IColorEntry => ({ hex, number: 500, hsl: { h: 0, s: 0, l: 0 } })
const item = (name: string): IVariableItem => ({ name, value: '1' })

describe('TokenResponse.merge', () => {
  it('starts from an empty response named after the module when nothing is loaded', () => {
    const merged = TokenResponse.merge(null, { projectName: 'Acme', palette: [color('#fff')] })

    expect(merged).toEqual({ ...TokenResponse.empty('Acme'), palette: [color('#fff')] })
  })

  it('keeps the known project name when the module has none', () => {
    const base = { ...TokenResponse.empty('Acme'), radii: [item('sm')] }

    const merged = TokenResponse.merge(base, { spacing: [item('md')] })

    expect(merged.projectName).toBe('Acme')
    expect(merged.radii).toEqual([item('sm')])
    expect(merged.spacing).toEqual([item('md')])
  })
})

describe('TokenResponse.count', () => {
  it('returns 0 without tokens', () => {
    expect(TokenResponse.count(null)).toBe(0)
  })

  it('counts colors, color groups, scales and typography', () => {
    const tokens = {
      ...TokenResponse.empty('Acme'),
      palette: [color('#000'), color('#111')],
      errorColor: [color('#f00')],
      colorGroups: { brand: [color('#0f0'), color('#00f')] },
      radii: [item('sm')],
      zIndices: [item('modal')],
      typography: {
        fontFamilyBody: 'Inter',
        fontFamilyHeading: 'Inter',
        base: [item('base')],
        fontSizeHeading: [item('h1'), item('h2')],
        fontSizeBody: [],
        letterSpacing: [],
        lineHeight: [item('tight')],
        customTokens: [item('custom')],
      },
    }

    expect(TokenResponse.count(tokens)).toBe(2 + 1 + 2 + 1 + 1 + 5)
  })
})
