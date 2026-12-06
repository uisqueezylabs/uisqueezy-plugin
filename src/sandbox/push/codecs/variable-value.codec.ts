/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

/**
 * Value conversions shared by push and its conflict check: manifest values (Figma native) to the
 * pull v2 string format, and the tolerant comparison the contract asks for
 * (figma-push-contract.md §2.4: hex case-insensitive, numbers ±0.0001, alpha ±1/255).
 */

import type { FigmaNativeValue, FigmaResolvedType, PushPullFormat } from '@contract'
import type { Rgba } from '../interfaces'

const NUMBER_TOLERANCE = 0.0001
const CHANNEL_TOLERANCE = 1 / 255 + 1e-9

/**
 * Converts and compares Figma / pull-format variable values.
 */
export class VariableValueCodec {
  static isRgb(value: unknown): value is RGB | RGBA {
    return (
      typeof value === 'object' &&
      value !== null &&
      typeof (value as RGB).r === 'number' &&
      typeof (value as RGB).g === 'number' &&
      typeof (value as RGB).b === 'number'
    )
  }

  static toRgba(value: RGB | RGBA): Rgba {
    return { r: value.r, g: value.g, b: value.b, a: 'a' in value && typeof value.a === 'number' ? value.a : 1 }
  }

  /** `#rrggbb`, or `#rrggbbaa` when alpha is below 1; lower case (pull v2 hex format). */
  static rgbaToHex(color: RGB | RGBA): string {
    const { r, g, b, a } = VariableValueCodec.toRgba(color)
    const hex = (channel: number) =>
      Math.round(Math.min(1, Math.max(0, channel)) * 255)
        .toString(16)
        .padStart(2, '0')
    const alpha = Math.round(Math.min(1, Math.max(0, a)) * 255)
    return `#${hex(r)}${hex(g)}${hex(b)}${alpha < 255 ? alpha.toString(16).padStart(2, '0') : ''}`
  }

  static hexToRgba(hex: string): Rgba | null {
    const clean = hex.trim().replace(/^#/, '')
    if (!/^([0-9a-f]{6}|[0-9a-f]{8})$/i.test(clean)) return null
    const channel = (index: number) => parseInt(clean.slice(index, index + 2), 16) / 255
    return { r: channel(0), g: channel(2), b: channel(4), a: clean.length === 8 ? channel(6) : 1 }
  }

  /** Manifest/Figma value → the Figma Plugin API value for a variable of `type`, or null if it does not fit. */
  static toFigmaValue(value: FigmaNativeValue | undefined, type: FigmaResolvedType): VariableValue | null {
    if (value === undefined || value === null) return null
    if (type === 'COLOR') return VariableValueCodec.isRgb(value) ? VariableValueCodec.toRgba(value) : null
    if (type === 'FLOAT') return typeof value === 'number' && Number.isFinite(value) ? value : null
    if (type === 'STRING') return typeof value === 'string' ? value : null
    return null
  }

  /** Figma value → pull v2 string (`#rrggbb[aa]`, `<n>px`, `<n>`, text). */
  static formatPullValue(value: VariableValue, format: PushPullFormat): string | null {
    if (format === 'hex') return VariableValueCodec.isRgb(value) ? VariableValueCodec.rgbaToHex(value) : null
    if (format === 'px') return typeof value === 'number' ? `${VariableValueCodec.round4(value)}px` : null
    if (format === 'number') return typeof value === 'number' ? String(VariableValueCodec.round4(value)) : null
    return typeof value === 'string' ? value : typeof value === 'number' ? String(value) : null
  }

  /** Pull-format values compared the way the backend normalizes them. */
  static samePullValue(a: string | number | undefined, b: string | number | undefined): boolean {
    if (a === undefined || b === undefined) return a === b
    if (typeof a === 'string' && typeof b === 'string') {
      const colorA = VariableValueCodec.hexToRgba(a)
      const colorB = VariableValueCodec.hexToRgba(b)
      if (colorA && colorB) {
        return (['r', 'g', 'b', 'a'] as const).every((key) => Math.abs(colorA[key] - colorB[key]) <= CHANNEL_TOLERANCE)
      }
    }
    const numberA = VariableValueCodec.parseNumber(a)
    const numberB = VariableValueCodec.parseNumber(b)
    if (numberA !== null && numberB !== null) return Math.abs(numberA - numberB) <= NUMBER_TOLERANCE
    return String(a).trim() === String(b).trim()
  }

  /** Two Figma values of the same variable type, compared with the same tolerances. */
  static sameFigmaValue(a: VariableValue | undefined, b: VariableValue | undefined): boolean {
    if (a === undefined || b === undefined) return a === b
    if (VariableValueCodec.isRgb(a) && VariableValueCodec.isRgb(b)) {
      const x = VariableValueCodec.toRgba(a)
      const y = VariableValueCodec.toRgba(b)
      return (['r', 'g', 'b', 'a'] as const).every((key) => Math.abs(x[key] - y[key]) <= CHANNEL_TOLERANCE)
    }
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= NUMBER_TOLERANCE
    return a === b
  }

  private static round4(n: number): number {
    return parseFloat(n.toFixed(4))
  }

  private static parseNumber(value: string | number): number | null {
    if (typeof value === 'number') return value
    const match = value.trim().match(/^(-?\d+(?:\.\d+)?)(px)?$/i)
    return match ? parseFloat(match[1]) : null
  }
}
