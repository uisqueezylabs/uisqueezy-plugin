/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ExportFormatId, ExportSourceFormat, IExportFormat, IExportModeAxis, IExportOptions } from '@/types'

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
    source: 'css',
    supportsModes: true,
  },
  {
    id: 'dtcg',
    label: 'DTCG',
    description: 'W3C Design Tokens JSON (.tokens.json) for Style Dictionary, Tokens Studio and other tools.',
    language: 'JSON',
    file: 'tokens.tokens.json',
    source: 'dtcg',
    supportsModes: false,
  },
  {
    id: 'tailwind',
    label: 'Tailwind CSS v4',
    description: 'Your tokens in the Tailwind theme: classes such as bg-blue-500 use your project variables.',
    language: 'CSS',
    file: 'tokens.tailwind.css',
    source: 'tailwind',
    supportsModes: true,
  },
  {
    id: 'ts',
    label: 'TypeScript',
    description: 'A typed module with token values, CSS variables and modes.',
    language: 'TypeScript',
    file: 'tokens.tokens.ts',
    source: 'ts',
    supportsModes: true,
  },
  {
    id: 'js',
    label: 'JavaScript + types',
    description: 'An ES module with a .d.ts file for its types. Both files are downloaded together.',
    language: 'JavaScript',
    file: 'tokens.tokens.js',
    source: 'js',
    supportsModes: true,
  },
  {
    id: 'swift',
    label: 'Swift (iOS)',
    description: 'SwiftUI and UIKit colors with dark mode built in, point sizes, font weights and shadows.',
    language: 'Swift',
    file: 'tokens.tokens.swift',
    source: 'swift',
    supportsModes: true,
  },
  {
    id: 'kotlin',
    label: 'Kotlin (Android)',
    description: 'Jetpack Compose colors with light and dark schemes, dp and sp values, font weights and shadows.',
    language: 'Kotlin',
    file: 'tokens.tokens.kt',
    source: 'kotlin',
    supportsModes: true,
  },
]

const PACKAGE_NAME = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/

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
    return `/ui/variables/${encodeURIComponent(projectId)}/export?${params.join('&')}`
  }
}
