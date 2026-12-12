/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IExportAxis, TokenModule } from '../../local/interfaces/graph'
import type { DtcgTokenType } from '../../local/interfaces/source'

/** A mode value that differs from the default, references resolved, in its DTCG form. */
export interface INativeModeValue {
  axisKey: string
  modeKey: string
  value: unknown
}

export interface INativeToken {
  id: string
  module: TokenModule
  type: DtcgTokenType
  /** DTCG path (`color.palette.blue.500`). */
  path: string[]
  /** Default mode value in its DTCG form. */
  value: unknown
  /** Dotted DTCG path of the token the default value points at. */
  aliasOf?: string
  modes: INativeModeValue[]
  description?: string
}

/** What the Swift and Kotlin files are written from: the DTCG tokens with typed values. */
export interface INativeModel {
  /** The file name, for the type name and the header. */
  name: string
  tokens: INativeToken[]
  axes: IExportAxis[]
}

export interface INamedToken {
  token: INativeToken
  /** Property name in the group (lowerCamelCase, not escaped). */
  name: string
}

export interface INativeGroup {
  module: TokenModule
  /** Group name in the file (`Colors`, `Spacing`...). */
  name: string
  tokens: INamedToken[]
}

/** The values that differ from the default in one mode. */
export interface INativeModeOverride {
  axisKey: string
  modeKey: string
  tokens: Array<{ token: INativeToken; value: unknown }>
}

export interface INativeColor {
  components: [number, number, number]
  alpha?: number
  hex: string
}

export interface INativeDimension {
  value: number
  unit: string
}

export interface INativeShadowLayer {
  color: INativeColor
  offsetX: INativeDimension
  offsetY: INativeDimension
  blur: INativeDimension
  spread: INativeDimension
  inset?: boolean
}
