/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ExportFormatGroup, ExportFormatId, IExportFormat, IExportModeAxis, IExportOptions } from '@/types'

const FORMATS: readonly IExportFormat[] = [
  {
    id: 'css',
    label: 'CSS',
    group: 'web',
    extension: 'css',
    language: 'css',
    description: 'Custom properties on :root, other modes on [data-axis="mode"] selectors.',
    supportsModes: true,
  },
  {
    id: 'scss',
    label: 'SCSS',
    group: 'web',
    extension: 'scss',
    language: 'scss',
    description: 'Sass variables next to the same custom properties as CSS.',
    supportsModes: true,
  },
  {
    id: 'tailwind',
    label: 'Tailwind v4',
    group: 'web',
    extension: 'tailwind.css',
    language: 'css',
    description: 'CSS variables plus @theme inline, so utilities like bg-primary-500 work.',
    supportsModes: true,
  },
  {
    id: 'ts',
    label: 'TypeScript',
    group: 'javascript',
    extension: 'tokens.ts',
    language: 'ts',
    description: 'A typed module of every token, with CSS variable references.',
    supportsModes: true,
  },
  {
    id: 'js',
    label: 'JavaScript',
    group: 'javascript',
    extension: 'tokens.js',
    language: 'js',
    description: 'The same module as plain ES module JavaScript.',
    supportsModes: true,
  },
  {
    id: 'dts',
    label: 'Type definitions',
    group: 'javascript',
    extension: 'tokens.d.ts',
    language: 'ts',
    description: 'Types for the JavaScript module.',
    supportsModes: true,
  },
  {
    id: 'dtcg',
    label: 'DTCG JSON',
    group: 'tokens',
    extension: 'tokens.json',
    language: 'json',
    description: 'W3C Design Tokens format with the default mode, for Style Dictionary and other tools.',
    supportsModes: false,
  },
  {
    id: 'resolver',
    label: 'DTCG Resolver',
    group: 'tokens',
    extension: 'resolver.json',
    language: 'json',
    description: 'DTCG resolver document that carries every mode.',
    supportsModes: false,
  },
  {
    id: 'swift',
    label: 'SwiftUI',
    group: 'native',
    extension: 'tokens.swift',
    language: 'swift',
    description: 'SwiftUI and UIKit values; dark mode colors adapt on their own.',
    supportsModes: true,
  },
  {
    id: 'kotlin',
    label: 'Jetpack Compose',
    group: 'native',
    extension: 'tokens.kt',
    language: 'kotlin',
    description: 'Kotlin values for Compose, in the package you choose.',
    supportsModes: true,
  },
]

const GROUP_LABELS: Record<ExportFormatGroup, string> = {
  web: 'Web',
  javascript: 'JavaScript',
  tokens: 'Design tokens',
  native: 'Native',
}

const PACKAGE_NAME = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/

/** The export formats UISqueezy offers and how the plugin asks for them. */
export class ExportFormats {
  static readonly all = FORMATS

  static of(id: ExportFormatId): IExportFormat {
    return FORMATS.find((format) => format.id === id) ?? FORMATS[0]
  }

  static groups(): { group: ExportFormatGroup; label: string; formats: IExportFormat[] }[] {
    return (Object.keys(GROUP_LABELS) as ExportFormatGroup[]).map((group) => ({
      group,
      label: GROUP_LABELS[group],
      formats: FORMATS.filter((format) => format.group === group),
    }))
  }

  /** Empty (the server default) or a valid Kotlin package. */
  static isPackageName(value: string): boolean {
    return value.trim() === '' || PACKAGE_NAME.test(value.trim())
  }

  /** Default modes are always exported, so they stay selected. */
  static defaultModeKeys(axes: IExportModeAxis[]): string[] {
    return axes.flatMap((axis) => axis.modes.filter((mode) => mode.isDefault).map((mode) => `${axis.key}/${mode.key}`))
  }

  static allModeKeys(axes: IExportModeAxis[]): string[] {
    return axes.flatMap((axis) => axis.modes.map((mode) => `${axis.key}/${mode.key}`))
  }

  /** `GET /ui/variables/:projectId/export` with only the parameters the format takes. */
  static path(projectId: string, options: IExportOptions): string {
    const format = ExportFormats.of(options.format)
    const params = [`format=${format.id}`]
    if (format.supportsModes && options.modes) params.push(`modes=${encodeURIComponent(options.modes.join(','))}`)
    if (format.id === 'tailwind' && options.resetDefaults) params.push('resetDefaults=true')
    const packageName = options.packageName.trim()
    if (format.id === 'kotlin' && packageName && ExportFormats.isPackageName(packageName)) {
      params.push(`packageName=${encodeURIComponent(packageName)}`)
    }
    return `/ui/variables/${encodeURIComponent(projectId)}/export?${params.join('&')}`
  }

  /** `acme-web.tokens.json`: the project name as a file name, then the format's extension. */
  static fileName(projectName: string | undefined, format: ExportFormatId): string {
    const base =
      (projectName ?? '')
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'tokens'
    return `${base}.${ExportFormats.of(format).extension}`
  }
}
