/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Where the plugin runs: Figma design (read and write) or Dev Mode (read only). */
export type EditorKind = 'figma' | 'dev'

export type DevTokenType = 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN'

/** A variable bound to one field of a layer, as Dev Mode shows it. */
export interface IInspectToken {
  /** Figma field the variable is bound to: `fills`, `itemSpacing`, `fontSize`… */
  field: string
  variableId: string
  name: string
  collectionName: string
  type: DevTokenType
  /** Value for this layer's mode, as text (`#3b82f6`, `16px`). */
  value: string
  /** CSS color for a swatch (colors only). */
  swatch?: string
  /** Name the CSS export writes (`--color-primary-500`). */
  cssName: string
  /** Name the SCSS export writes (`$color-primary-500`). */
  scssName: string
  /** From a library, not this file. */
  remote: boolean
}

export type InspectStyleKind = 'text' | 'effect' | 'fill' | 'stroke'

export interface IInspectStyle {
  kind: InspectStyleKind
  name: string
}

export interface IInspectNode {
  id: string
  name: string
  type: string
  tokens: IInspectToken[]
  styles: IInspectStyle[]
}

/** The selected layers (the first ones when many are selected). */
export interface IInspectSelection {
  nodes: IInspectNode[]
  total: number
}
