/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IExportAxis, IGraphNode } from '../../local/interfaces/graph'

export type TypographyKind =
  | 'fontSize'
  | 'fontWeight'
  | 'lineHeight'
  | 'letterSpacing'
  | 'fontFamily'
  | 'paragraphSpacing'

/** One token of the CSS export, with its DTCG path and its values per mode. */
export interface ITokenRow {
  tokenId: string
  node: IGraphNode
  /** DTCG path (`color.blue.500`). */
  path: string[]
  /** CSS variable name (`--color-blue-500`). */
  cssName: string
  /** Default mode value as written in CSS (references resolved). */
  value: string
  /** Values of the modes that differ from the default. */
  modes: Array<{ axisKey: string; modeKey: string; value: string }>
  typographyKind: TypographyKind | null
}

/** What Tailwind and the TS/JS modules are written from: the CSS export and one row per token. */
export interface IFrameworkModel {
  css: string
  rows: ITokenRow[]
  axes: IExportAxis[]
  hasModes: boolean
}

/** Which token module file: TypeScript, JavaScript or its .d.ts. */
export type TokenModuleKind = 'ts' | 'js' | 'dts'
