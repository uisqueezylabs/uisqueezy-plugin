/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { PullFormatReader } from '../../figma'
import type { FigmaCollectionTokenModule, IColorEntry } from '../interfaces'
import { SOURCE_NAME_KEY, SOURCE_NUMBER_KEY } from './collector.constants'

/**
 * Encodes Figma variable values into pull-payload strings and color entries,
 * and reads push-written source pluginData.
 */
export class PullValueCodec {
  static isFigmaColor(value: VariableValue): value is RGB | RGBA {
    return typeof value === 'object' && value !== null && 'r' in value && 'g' in value && 'b' in value
  }

  static figmaColorToEntry(color: RGB | RGBA, number: number): IColorEntry {
    const r = (color as RGB).r
    const g = (color as RGB).g
    const b = (color as RGB).b
    const a = 'a' in color ? (color as RGBA).a : 1
    const toHex = (v: number) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, '0')
    const hex = a < 1 ? `#${[r, g, b].map(toHex).join('')}${toHex(a)}` : `#${[r, g, b].map(toHex).join('')}`
    const hsl = PullValueCodec.rgbToHsl(r, g, b)
    return { hex, number, hsl }
  }

  static readSourceName(variable: Variable): string | undefined {
    const value = variable.getPluginData(SOURCE_NAME_KEY)
    return value || undefined
  }

  static readSourceNumber(variable: Variable): number | undefined {
    const value = variable.getPluginData(SOURCE_NUMBER_KEY)
    if (!value) return undefined
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : undefined
  }

  static floatToCssValue(cleanName: string, value: number): string {
    const rounded = parseFloat(value.toFixed(4))
    const lower = cleanName.toLowerCase()

    if (lower.includes('letter-spacing')) return `${rounded}em`
    if (lower.includes('line-height') || lower.includes('weight')) return `${rounded}`
    return `${rounded}px`
  }

  /**
   * FLOAT → payload string. A variable written by push v2 carries its pull format in pluginData;
   * otherwise the name decides (v1 behaviour), and z-indices are whole numbers.
   */
  static formatFloatValue(variable: Variable, cleanName: string, group: string, value: number): string {
    const rounded = parseFloat(value.toFixed(4))
    const pullFormat = PullFormatReader.read(variable)
    if (pullFormat === 'px') return `${rounded}px`
    if (pullFormat === 'number') return String(rounded)
    if (group === 'zIndices') return String(Math.round(value))
    if (variable.scopes?.includes('FONT_WEIGHT')) return String(rounded)
    return PullValueCodec.floatToCssValue(cleanName, value)
  }

  static stringifyCollectionValue(
    variable: Variable,
    value: VariableValue,
    module: FigmaCollectionTokenModule,
  ): string | null {
    if (variable.resolvedType === 'COLOR') {
      return PullValueCodec.figmaColorToEntry(value as RGB | RGBA, 0).hex
    }

    if (variable.resolvedType === 'FLOAT') {
      if (typeof value !== 'number') return null
      if (module === 'zIndex') return String(Math.round(value))
      return PullValueCodec.floatToCssValue(variable.name, value)
    }

    if (variable.resolvedType === 'STRING') {
      return typeof value === 'string' ? value : null
    }

    return null
  }

  private static rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
    const max = Math.max(r, g, b),
      min = Math.min(r, g, b)
    const l = (max + min) / 2
    if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) }
    const d = max - min
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    let h = 0
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
    else if (max === g) h = ((b - r) / d + 2) / 6
    else h = ((r - g) / d + 4) / 6
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
  }
}
