/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Formats of the web app's export page; LESS is built from the CSS export, JavaScript ships its .d.ts. */
export type ExportFormatId = 'css' | 'scss' | 'less' | 'dtcg' | 'tailwind' | 'ts' | 'js' | 'swift' | 'kotlin'

/** Formats of `GET /ui/variables/:projectId/export`. */
export type ExportSourceFormat =
  | 'css'
  | 'scss'
  | 'less'
  | 'tailwind'
  | 'ts'
  | 'js'
  | 'dts'
  | 'dtcg'
  | 'resolver'
  | 'swift'
  | 'kotlin'

export interface IExportFormat {
  id: ExportFormatId
  label: string
  description: string
  /** Name shown in the code window's status bar. */
  language: string
  /** Name of the main file. */
  file: string
  source: ExportSourceFormat
  /** Accepts the `modes` parameter. */
  supportsModes: boolean
  /** Shown with a "New" badge, like on the web app's export page. */
  isNew?: boolean
}

export interface IExportMode {
  key: string
  name: string
  isDefault: boolean
}

export interface IExportModeAxis {
  key: string
  name: string
  modes: IExportMode[]
}

export type ExportColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch' | 'p3'

export interface IExportOptions {
  format: ExportFormatId
  /** Selected `axis/mode` keys; null exports every mode. */
  modes: string[] | null
  resetDefaults: boolean
  packageName: string
  /** Color values written in this format; unset keeps UISqueezy's default. */
  colorFormat?: ExportColorFormat | null
  /** Name prefix for CSS, SCSS and LESS variables. */
  prefix?: string
  /** UISqueezy collection ids; null exports every collection (design tokens projects only). */
  collections?: string[] | null
  /** `resolve` writes values instead of references (design tokens projects only). */
  aliases?: 'keep' | 'resolve'
}

/** What UISqueezy sent for one format: the main file and the files that come with it. */
export interface IExportResult {
  format: ExportFormatId
  content: string
  /** Tokens the format skipped or converted. */
  warnings: number
  hasModes: boolean
  /** JavaScript: the .d.ts file. */
  typings?: string
  /** DTCG with modes: the resolver file that carries every mode. */
  resolver?: string
}

export interface IExportFile {
  key: string
  name: string
  content: string
  /** Main file (downloaded), companion (downloaded with it) or a per-mode file shown in the modes folder. */
  role: 'main' | 'companion' | 'mode'
  language: string
}
