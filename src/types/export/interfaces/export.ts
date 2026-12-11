/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Formats of `GET /ui/variables/:projectId/export`, as UISqueezy names them. */
export type ExportFormatId =
  | 'css'
  | 'scss'
  | 'tailwind'
  | 'ts'
  | 'js'
  | 'dts'
  | 'dtcg'
  | 'resolver'
  | 'swift'
  | 'kotlin'

export type ExportFormatGroup = 'web' | 'javascript' | 'tokens' | 'native'

export type ExportLanguage = 'css' | 'scss' | 'ts' | 'js' | 'json' | 'swift' | 'kotlin'

export interface IExportFormat {
  id: ExportFormatId
  label: string
  group: ExportFormatGroup
  /** File name suffix after the project name, e.g. `tokens.json`. */
  extension: string
  language: ExportLanguage
  description: string
  /** Accepts the `modes` parameter; the other formats always carry the default mode or every mode. */
  supportsModes: boolean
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

export interface IExportOptions {
  format: ExportFormatId
  /** Selected `axis/mode` keys; null exports every mode. */
  modes: string[] | null
  resetDefaults: boolean
  packageName: string
}

export interface IExportResult {
  format: ExportFormatId
  content: string
  /** Tokens the format skipped or converted. */
  warnings: number
}
