/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { DevTokenType } from '@/types'
import { ColorFormat } from '../export/renderers/color.format'

interface IFigmaColor {
  r: number
  g: number
  b: number
  a?: number
}

/** Fields whose numbers have no unit in CSS. */
const UNITLESS = new Set(['opacity', 'fontWeight'])

const isColor = (value: unknown): value is IFigmaColor =>
  typeof value === 'object' && value !== null && 'r' in value && 'g' in value && 'b' in value

const trim = (n: number) => String(Math.round(n * 1000) / 1000)

/** A resolved variable value as Dev Mode shows it and writes it in CSS. */
export class DevValue {
  static text(type: DevTokenType, value: unknown, field: string): string {
    if (type === 'COLOR' && isColor(value)) return DevValue.hex(value)
    if (type === 'FLOAT' && typeof value === 'number') return UNITLESS.has(field) ? trim(value) : `${trim(value)}px`
    if (type === 'BOOLEAN') return value ? 'true' : 'false'
    return value == null ? '' : String(value)
  }

  static hex(color: IFigmaColor): string {
    return ColorFormat.format({ r: color.r, g: color.g, b: color.b, a: color.a ?? 1 }, 'hex')
  }
}
