/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ICodeSyntax, IRgbaValue, ResolvedType, UnitHint, VariableScope } from '@contract/v3'

/** A value as the file keeps it: Figma's own (colors 0–1, px numbers, strings). */
export type ModelLiteral = IRgbaValue | number | string | boolean

export type ModelValue = { kind: 'literal'; value: ModelLiteral } | { kind: 'alias'; variableId: string }

export interface IModelMode {
  id: string
  /** Lowercase key from the name, unique in the collection (`dark`, `high-contrast`). */
  key: string
  name: string
  isDefault: boolean
}

export interface IModelCollection {
  id: string
  name: string
  /** Default mode first, then the file's order. */
  modes: IModelMode[]
}

export interface IModelVariable {
  id: string
  collectionId: string
  name: string
  resolvedType: ResolvedType
  scopes: VariableScope[]
  tags: string[]
  unitHint: UnitHint | null
  codeSyntax: ICodeSyntax
  description: string
  /** Position in its collection. */
  order: number
  valuesByMode: Record<string, ModelValue>
}

export interface IModelTextStyle {
  fontFamily: string
  fontStyle: string
  fontWeight: number | null
  fontSize: number
  lineHeight: { unit: 'AUTO' } | { unit: 'PIXELS' | 'PERCENT'; value: number }
  letterSpacing: { unit: 'PIXELS' | 'PERCENT'; value: number }
  /** Field → variable id. */
  bindings: Partial<Record<string, string>>
}

export interface IModelShadowEffect {
  type: 'DROP_SHADOW' | 'INNER_SHADOW'
  color: IRgbaValue
  offsetX: number
  offsetY: number
  radius: number
  spread: number
  visible: boolean
  bindings: Partial<Record<'color' | 'offsetX' | 'offsetY' | 'radius' | 'spread', string>>
}

export interface IModelOtherEffect {
  type: 'LAYER_BLUR' | 'BACKGROUND_BLUR' | 'OTHER'
  visible: boolean
}

export type ModelEffect = IModelShadowEffect | IModelOtherEffect

export interface IModelStyle {
  id: string
  type: 'TEXT' | 'EFFECT'
  name: string
  description: string
  order: number
  text: IModelTextStyle | null
  effects: ModelEffect[] | null
}

/** The tokens of the open Figma file, checked the way UISqueezy checks them on a pull. */
export interface IExportModel {
  collections: IModelCollection[]
  variables: IModelVariable[]
  styles: IModelStyle[]
}
