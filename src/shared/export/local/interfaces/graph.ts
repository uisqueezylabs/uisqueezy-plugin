/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export interface IColorLiteral {
  colorSpace: 'srgb'
  components: [number, number, number]
  hex: string
  alpha?: number
}

export interface IDimensionLiteral {
  value: number
  unit: string
}

/** A value with no typed form (a string that is not a font family, `none`). Written as is. */
export interface IRawLiteral {
  raw: string
}

export interface IShadowLayer {
  color: IColorLiteral
  offsetX: IDimensionLiteral
  offsetY: IDimensionLiteral
  blur: IDimensionLiteral
  spread: IDimensionLiteral
  inset?: boolean
}

export type Literal = IColorLiteral | IDimensionLiteral | IRawLiteral | number | string | IShadowLayer[]

export type TokenType = 'color' | 'dimension' | 'number' | 'fontWeight' | 'fontFamily' | 'shadow'

/** Export grouping: Tailwind namespace, Swift/Kotlin group, DTCG order. */
export type TokenModule = 'color' | 'typography' | 'spacing' | 'size' | 'radii' | 'shadow' | 'zIndex' | 'breakpoint'

export type ShadowField = 'color' | 'offsetX' | 'offsetY' | 'blur' | 'spread'

export type GraphValue =
  | { kind: 'literal'; value: Literal }
  | { kind: 'ref'; tokenId: string }
  | { kind: 'composite'; value: Array<Record<string, unknown>> }

export interface IGraphBinding {
  tokenId: string
  /** null: the default mode (base value). */
  modeId: string | null
  value: GraphValue
}

export interface IGraphNode {
  id: string
  module: TokenModule
  type: TokenType
  /** Default mode value, aliases resolved. */
  literal: Literal
  label: string
}

export interface IGraphMode {
  id: string
  key: string
  name: string
  isDefault: boolean
}

/** A collection with more than one mode. */
export interface IGraphAxis {
  id: string
  key: string
  name: string
  modes: IGraphMode[]
}

export interface IExportAxis {
  axis: IGraphAxis
  /** Modes other than the default that the export writes. */
  modes: IGraphMode[]
}

export interface IExportGraph {
  nodes: Map<string, IGraphNode>
  /** Token → mode key (`BASE` or a mode id) → binding. */
  bindings: Map<string, Map<string, IGraphBinding>>
  axes: IGraphAxis[]
  exportAxes: IExportAxis[]
}
