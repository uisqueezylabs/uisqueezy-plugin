/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { PresetKey } from '@contract/v3'
import type { IExportGraph, ShadowField, TokenModule } from './graph'

export type DtcgTokenType = 'color' | 'dimension' | 'number' | 'fontFamily' | 'fontWeight' | 'shadow' | 'typography'

export interface IDtcgToken {
  path: string[]
  type: DtcgTokenType
  value: unknown
  /** Token id the default value points at. */
  alias?: string
  /** Shadow layer field → token id. */
  layerAliases?: Array<Partial<Record<ShadowField, string>>>
  /** Typography field → token id. */
  fieldAliases?: Partial<Record<string, string>>
  description?: string
  id: string
  module: TokenModule
  /** The variable or style name. */
  originalPath: string
  /** Creation order, for name collisions. */
  order: number
}

export interface IDtcgTree {
  tokens: IDtcgToken[]
  /** Tokens with no DTCG form (still used for names). */
  skipped: Array<{ id: string; path: string[] }>
}

/** One CSS or SCSS variable of the export. */
export interface IVariableEntry {
  name: string
  value: string
  tokenId: string
}

/** Which part of the file an export covers. */
export interface IExportView {
  /** Collection ids or names (case-insensitive); all when empty. */
  collections?: string[]
  /** Write resolved values instead of references. */
  resolveAliases?: boolean
}

/** Everything the file renderers read, built once per export. */
export interface IExportSource {
  graph: IExportGraph
  tree: IDtcgTree
  css: IVariableEntry[]
  scss: IVariableEntry[]
  /** Token id → export path. */
  paths: Map<string, string[]>
  presets: Map<string, PresetKey | null>
}

export interface IDtcgColor {
  colorSpace: 'srgb'
  components: [number, number, number]
  alpha?: number
  hex: string
}

export interface IDtcgDimension {
  value: number
  unit: 'px' | 'rem'
}
