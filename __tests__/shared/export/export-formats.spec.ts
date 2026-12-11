/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { ExportFormats } from '@/shared'
import type { IExportModeAxis, IExportOptions } from '@/types'

const options = (patch: Partial<IExportOptions> = {}): IExportOptions => ({
  format: 'css',
  modes: null,
  resetDefaults: false,
  packageName: '',
  ...patch,
})

const AXES: IExportModeAxis[] = [
  {
    key: 'theme',
    name: 'Theme',
    modes: [
      { key: 'light', name: 'Light', isDefault: true },
      { key: 'dark', name: 'Dark', isDefault: false },
    ],
  },
]

describe('ExportFormats', () => {
  it('lists the web app formats in its order', () => {
    expect(ExportFormats.all.map((format) => format.id)).toEqual([
      'css',
      'scss',
      'less',
      'dtcg',
      'tailwind',
      'ts',
      'js',
      'swift',
      'kotlin',
    ])
  })

  it('builds the export path from the backend source format', () => {
    expect(ExportFormats.path('p 1', options())).toBe('/ui/variables/p%201/export?format=css')
    expect(ExportFormats.path('p1', options({ format: 'less' }))).toBe('/ui/variables/p1/export?format=css')
    expect(ExportFormats.path('p1', options({ format: 'js' }), 'dts')).toBe('/ui/variables/p1/export?format=dts')
  })

  it('sends picked modes only for formats that take them', () => {
    const modes = ['theme/light']
    expect(ExportFormats.path('p1', options({ modes }))).toBe('/ui/variables/p1/export?format=css&modes=theme%2Flight')
    expect(ExportFormats.path('p1', options({ format: 'dtcg', modes }))).toBe('/ui/variables/p1/export?format=dtcg')
    expect(ExportFormats.path('p1', options({ format: 'dtcg', modes }), 'resolver')).toBe(
      '/ui/variables/p1/export?format=resolver',
    )
  })

  it('adds the Tailwind and Kotlin options', () => {
    expect(ExportFormats.path('p1', options({ format: 'tailwind', resetDefaults: true }))).toContain(
      'resetDefaults=true',
    )
    expect(ExportFormats.path('p1', options({ format: 'kotlin', packageName: 'com.acme.ui' }))).toContain(
      'packageName=com.acme.ui',
    )
  })

  it('validates Kotlin packages and lists every mode key', () => {
    expect(ExportFormats.isPackageName('')).toBe(true)
    expect(ExportFormats.isPackageName('com.acme.ui')).toBe(true)
    expect(ExportFormats.isPackageName('Com..x')).toBe(false)
    expect(ExportFormats.allModeKeys(AXES)).toEqual(['theme/light', 'theme/dark'])
  })
})
