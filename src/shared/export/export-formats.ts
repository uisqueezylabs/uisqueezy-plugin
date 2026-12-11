/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type {
  ExportColorFormat,
  ExportFormatId,
  ExportSourceFormat,
  IExportFormat,
  IExportModeAxis,
  IExportOptions,
} from '@/types'

const FORMATS: readonly IExportFormat[] = [
  {
    id: 'css',
    label: 'CSS',
    description: 'Custom properties on :root, usable in any stylesheet.',
    language: 'CSS',
    file: 'tokens.css',
    source: 'css',
    supportsModes: true,
  },
  {
    id: 'scss',
    label: 'SCSS',
    description: 'Sass variables with the $ prefix.',
    language: 'SCSS',
    file: '_tokens.scss',
    source: 'scss',
    supportsModes: true,
  },
  {
    id: 'less',
    label: 'LESS',
    description: 'LESS variables with the @ prefix.',
    language: 'LESS',
    file: 'tokens.less',
    source: 'less',
    supportsModes: true,
  },
  {
    id: 'dtcg',
    isNew: true,
    label: 'DTCG',
    description: 'W3C Design Tokens JSON (.tokens.json) for Style Dictionary, Tokens Studio and other tools.',
    language: 'JSON',
    file: 'tokens.tokens.json',
    source: 'dtcg',
    supportsModes: false,
  },
  {
    id: 'tailwind',
    isNew: true,
    label: 'Tailwind CSS v4',
    description: 'Your tokens in the Tailwind theme: classes such as bg-blue-500 use your project variables.',
    language: 'CSS',
    file: 'tokens.tailwind.css',
    source: 'tailwind',
    supportsModes: true,
  },
  {
    id: 'ts',
    isNew: true,
    label: 'TypeScript',
    description: 'A typed module with token values, CSS variables and modes.',
    language: 'TypeScript',
    file: 'tokens.tokens.ts',
    source: 'ts',
    supportsModes: true,
  },
  {
    id: 'js',
    isNew: true,
    label: 'JavaScript + types',
    description: 'An ES module with a .d.ts file for its types. Both files are downloaded together.',
    language: 'JavaScript',
    file: 'tokens.tokens.js',
    source: 'js',
    supportsModes: true,
  },
  {
    id: 'swift',
    isNew: true,
    label: 'Swift (iOS)',
    description: 'SwiftUI and UIKit colors with dark mode built in, point sizes, font weights and shadows.',
    language: 'Swift',
    file: 'tokens.tokens.swift',
    source: 'swift',
    supportsModes: true,
  },
  {
    id: 'kotlin',
    isNew: true,
    label: 'Kotlin (Android)',
    description: 'Jetpack Compose colors with light and dark schemes, dp and sp values, font weights and shadows.',
    language: 'Kotlin',
    file: 'tokens.tokens.kt',
    source: 'kotlin',
    supportsModes: true,
  },
]

const PACKAGE_NAME = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/
const PREFIX = /^[a-z][a-z0-9-]{0,31}$/

const COLOR_FORMAT_SOURCES: ReadonlySet<ExportSourceFormat> = new Set([
  'css',
  'scss',
  'less',
  'tailwind',
  'ts',
  'js',
  'dts',
])
const PREFIX_SOURCES: ReadonlySet<ExportSourceFormat> = new Set(['css', 'scss', 'less'])

export const EXPORT_COLOR_FORMATS: { id: ExportColorFormat; label: string }[] = [
  { id: 'hex', label: 'HEX' },
  { id: 'rgb', label: 'RGB' },
  { id: 'hsl', label: 'HSL' },
  { id: 'oklch', label: 'OKLCH' },
  { id: 'p3', label: 'Display P3' },
]

/** The formats of the web app's export page and how the plugin asks UISqueezy for them. */
export class ExportFormats {
  static readonly all = FORMATS

  static of(id: ExportFormatId): IExportFormat {
    return FORMATS.find((format) => format.id === id) ?? FORMATS[0]
  }

  /** Empty (the server default) or a valid Kotlin package. */
  static isPackageName(value: string): boolean {
    return value.trim() === '' || PACKAGE_NAME.test(value.trim())
  }

  /** Empty (no prefix) or lowercase letters, digits and dashes starting with a letter. */
  static isPrefix(value: string): boolean {
    const prefix = value.trim().replace(/-+$/, '')
    return prefix === '' || PREFIX.test(prefix)
  }

  static supportsColorFormat(format: ExportFormatId): boolean {
    return COLOR_FORMAT_SOURCES.has(ExportFormats.of(format).source)
  }

  static supportsPrefix(format: ExportFormatId): boolean {
    return PREFIX_SOURCES.has(ExportFormats.of(format).source)
  }

  static allModeKeys(axes: IExportModeAxis[]): string[] {
    return axes.flatMap((axis) => axis.modes.map((mode) => `${axis.key}/${mode.key}`))
  }

  /** `GET /ui/variables/:projectId/export` for the format itself or a file that comes with it. */
  static path(
    projectId: string,
    options: IExportOptions,
    source: ExportSourceFormat = ExportFormats.of(options.format).source,
  ): string {
    const format = ExportFormats.of(options.format)
    const params = [`format=${source}`]
    if (format.supportsModes && source !== 'resolver' && options.modes) {
      params.push(`modes=${encodeURIComponent(options.modes.join(','))}`)
    }
    if (source === 'tailwind' && options.resetDefaults) params.push('resetDefaults=true')
    const packageName = options.packageName.trim()
    if (source === 'kotlin' && packageName && ExportFormats.isPackageName(packageName)) {
      params.push(`packageName=${encodeURIComponent(packageName)}`)
    }
    if (options.colorFormat && COLOR_FORMAT_SOURCES.has(source)) params.push(`colorFormat=${options.colorFormat}`)
    const prefix = (options.prefix ?? '').trim().replace(/-+$/, '')
    if (prefix && PREFIX_SOURCES.has(source) && PREFIX.test(prefix)) params.push(`prefix=${prefix}`)
    if (options.collections?.length) params.push(`collections=${encodeURIComponent(options.collections.join(','))}`)
    if (options.aliases === 'resolve') params.push('aliases=resolve')
    return `/ui/variables/${encodeURIComponent(projectId)}/export?${params.join('&')}`
  }
}
