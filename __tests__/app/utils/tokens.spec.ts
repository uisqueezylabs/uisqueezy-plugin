// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import type { IColorEntry, IVariableItem } from '@/app/types'
import { countTokens, emptyTokenResponse, mergeTokens } from '@/app/utils/tokens'

const color = (hex: string): IColorEntry => ({ hex, number: 500, hsl: { h: 0, s: 0, l: 0 } })
const item = (name: string): IVariableItem => ({ name, value: '1' })

describe('mergeTokens', () => {
  it('starts from an empty response named after the module when nothing is loaded', () => {
    const merged = mergeTokens(null, { projectName: 'Acme', palette: [color('#fff')] })

    expect(merged).toEqual({ ...emptyTokenResponse('Acme'), palette: [color('#fff')] })
  })

  it('keeps the known project name when the module has none', () => {
    const base = { ...emptyTokenResponse('Acme'), radii: [item('sm')] }

    const merged = mergeTokens(base, { spacing: [item('md')] })

    expect(merged.projectName).toBe('Acme')
    expect(merged.radii).toEqual([item('sm')])
    expect(merged.spacing).toEqual([item('md')])
  })
})

describe('countTokens', () => {
  it('returns 0 without tokens', () => {
    expect(countTokens(null)).toBe(0)
  })

  it('counts colors, color groups, scales and typography', () => {
    const tokens = {
      ...emptyTokenResponse('Acme'),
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

    expect(countTokens(tokens)).toBe(2 + 1 + 2 + 1 + 1 + 5)
  })
})
