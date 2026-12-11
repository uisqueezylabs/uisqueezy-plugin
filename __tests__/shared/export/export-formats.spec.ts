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
  {
    key: 'density',
    name: 'Density',
    modes: [
      { key: 'regular', name: 'Regular', isDefault: true },
      { key: 'compact', name: 'Compact', isDefault: false },
    ],
  },
]

describe('ExportFormats', () => {
  it('offers the ten formats of the export endpoint in four groups', () => {
    expect(ExportFormats.all.map((format) => format.id)).toEqual([
      'css',
      'scss',
      'tailwind',
      'ts',
      'js',
      'dts',
      'dtcg',
      'resolver',
      'swift',
      'kotlin',
    ])
    expect(ExportFormats.groups().map((group) => [group.label, group.formats.length])).toEqual([
      ['Web', 3],
      ['JavaScript', 3],
      ['Design tokens', 2],
      ['Native', 2],
    ])
  })

  it('asks for every mode by leaving modes out', () => {
    expect(ExportFormats.path('p1', options())).toBe('/ui/variables/p1/export?format=css')
  })

  it('sends the chosen modes only to formats that take them', () => {
    expect(ExportFormats.path('p1', options({ modes: ['theme/light', 'theme/dark'] }))).toBe(
      '/ui/variables/p1/export?format=css&modes=theme%2Flight%2Ctheme%2Fdark',
    )
    expect(ExportFormats.path('p1', options({ format: 'dtcg', modes: ['theme/dark'] }))).toBe(
      '/ui/variables/p1/export?format=dtcg',
    )
  })

  it('sends resetDefaults only for Tailwind and a valid package only for Kotlin', () => {
    expect(ExportFormats.path('p1', options({ format: 'tailwind', resetDefaults: true }))).toBe(
      '/ui/variables/p1/export?format=tailwind&resetDefaults=true',
    )
    expect(ExportFormats.path('p1', options({ format: 'css', resetDefaults: true }))).toBe(
      '/ui/variables/p1/export?format=css',
    )
    expect(ExportFormats.path('p1', options({ format: 'kotlin', packageName: ' com.acme.ui ' }))).toBe(
      '/ui/variables/p1/export?format=kotlin&packageName=com.acme.ui',
    )
    expect(ExportFormats.path('p1', options({ format: 'kotlin', packageName: 'Com.Acme' }))).toBe(
      '/ui/variables/p1/export?format=kotlin',
    )
  })

  it('validates Kotlin package names, empty meaning the default', () => {
    expect(ExportFormats.isPackageName('')).toBe(true)
    expect(ExportFormats.isPackageName('com.acme.design_tokens')).toBe(true)
    expect(ExportFormats.isPackageName('com..acme')).toBe(false)
    expect(ExportFormats.isPackageName('1com.acme')).toBe(false)
  })

  it('lists axis/mode keys, default modes apart', () => {
    expect(ExportFormats.allModeKeys(AXES)).toEqual(['theme/light', 'theme/dark', 'density/regular', 'density/compact'])
    expect(ExportFormats.defaultModeKeys(AXES)).toEqual(['theme/light', 'density/regular'])
  })

  it('names the file after the project and the format', () => {
    expect(ExportFormats.fileName('Acme Web', 'dtcg')).toBe('acme-web.tokens.json')
    expect(ExportFormats.fileName('Ürün Ekibi!', 'tailwind')).toBe('urun-ekibi.tailwind.css')
    expect(ExportFormats.fileName(undefined, 'kotlin')).toBe('tokens.tokens.kt')
  })
})
