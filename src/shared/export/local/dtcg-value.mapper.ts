/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IColorLiteral, Literal, TokenModule } from './interfaces/graph'
import type { DtcgTokenType, IDtcgColor, IDtcgDimension } from './interfaces/source'
import { LiteralFormat } from './literal.format'

/** A DTCG value, or null when the value has no DTCG form (the token is left out of DTCG files). */
type Mapped = { value: unknown } | null

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const RGB_FUNCTION = /^rgba?\(\s*([^)]*)\)$/i
const NUMERIC = /^(-?(?:\d+(?:\.\d*)?|\.\d+))\s*([a-z%]*)$/i
const NAMED: Record<string, [number, number, number, number]> = {
  transparent: [0, 0, 0, 0],
  black: [0, 0, 0, 1],
  white: [255, 255, 255, 1],
}
const FONT_WEIGHT_NAMES = new Set([
  'thin',
  'hairline',
  'extra-light',
  'ultra-light',
  'light',
  'normal',
  'regular',
  'book',
  'medium',
  'semi-bold',
  'demi-bold',
  'bold',
  'extra-bold',
  'ultra-bold',
  'black',
  'heavy',
  'extra-black',
  'ultra-black',
])

const round4 = (n: number) => Math.round(n * 10_000) / 10_000
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/** Token values in their W3C Design Tokens (DTCG) form. */
export class DtcgValueMapper {
  static map(type: DtcgTokenType, module: TokenModule, literal: Literal): Mapped {
    if (type === 'typography') return null
    const text = LiteralFormat.toString(type, literal)
    switch (type) {
      case 'color': {
        if (LiteralFormat.isRaw(literal)) return DtcgValueMapper.cssColor(literal.raw)
        const color = literal as IColorLiteral
        return DtcgValueMapper.hexColor(color.hex, color.alpha ?? 1)
      }
      case 'dimension':
        return DtcgValueMapper.dimension(text)
      case 'number':
        if (module === 'zIndex') return DtcgValueMapper.zIndex(text)
        if (module === 'typography') return DtcgValueMapper.lineHeight(text)
        return typeof literal === 'number' ? { value: literal } : null
      case 'fontWeight':
        return DtcgValueMapper.fontWeight(typeof literal === 'number' ? literal : text)
      case 'fontFamily':
        return DtcgValueMapper.fontFamily(text)
      case 'shadow':
        return DtcgValueMapper.shadow(text)
    }
  }

  static rgbColor(r: number, g: number, b: number, alpha = 1): IDtcgColor {
    const channels = [r, g, b].map((channel) => clamp(channel, 0, 255))
    const value: IDtcgColor = {
      colorSpace: 'srgb',
      components: channels.map((channel) => round4(channel / 255)) as [number, number, number],
      hex: `#${channels.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`,
    }
    const a = round4(clamp(alpha, 0, 1))
    if (a < 1) value.alpha = a
    return value
  }

  static hexColor(hex: string, alpha = 1): { value: IDtcgColor } | null {
    const match = HEX.exec(String(hex ?? '').trim())
    if (!match) return null
    let digits = (match[1] ?? '').toLowerCase()
    if (digits.length <= 4) {
      digits = digits
        .split('')
        .map((digit) => digit + digit)
        .join('')
    }
    const channel = (from: number) => Number.parseInt(digits.slice(from, from + 2), 16)
    const hexAlpha = digits.length === 8 ? channel(6) / 255 : 1
    return { value: DtcgValueMapper.rgbColor(channel(0), channel(2), channel(4), hexAlpha * alpha) }
  }

  static cssColor(raw: string): { value: IDtcgColor } | null {
    const value = String(raw ?? '').trim()
    if (value.startsWith('#')) return DtcgValueMapper.hexColor(value)
    const named = NAMED[value.toLowerCase()]
    if (named) return { value: DtcgValueMapper.rgbColor(named[0], named[1], named[2], named[3]) }
    const fn = RGB_FUNCTION.exec(value)
    if (!fn) return null
    const body = fn[1] ?? ''
    let parts: string[]
    let alphaPart: string | undefined
    if (body.includes(',')) {
      parts = body.split(',')
      alphaPart = parts.length === 4 ? parts.pop() : undefined
    } else {
      const [channels, alpha] = body.split('/')
      parts = (channels ?? '').trim().split(/\s+/)
      alphaPart = alpha
    }
    if (parts.length !== 3) return null
    const [r, g, b] = parts.map((part) => DtcgValueMapper.fraction(part, 255))
    const a = alphaPart === undefined ? 1 : DtcgValueMapper.fraction(alphaPart, 1)
    if (r === null || g === null || b === null || a === null || r === undefined || g === undefined || b === undefined)
      return null
    return { value: DtcgValueMapper.rgbColor(r, g, b, a) }
  }

  /** `50%` → half of `scale`, a number as is. */
  private static fraction(raw: string, scale: number): number | null {
    const value = raw.trim()
    if (value.endsWith('%')) {
      const n = Number(value.slice(0, -1))
      return Number.isFinite(n) ? (n / 100) * scale : null
    }
    const n = Number(value)
    return value !== '' && Number.isFinite(n) ? n : null
  }

  static numeric(raw: unknown): { value: number; unit: string } | null {
    if (typeof raw === 'number') return Number.isFinite(raw) ? { value: raw, unit: '' } : null
    if (typeof raw !== 'string') return null
    const match = NUMERIC.exec(raw.trim())
    if (!match) return null
    return { value: Number(match[1]), unit: (match[2] ?? '').toLowerCase() }
  }

  static dimension(raw: unknown): { value: IDtcgDimension } | null {
    const parsed = DtcgValueMapper.numeric(raw)
    if (!parsed) return null
    if (!parsed.unit) return parsed.value === 0 ? { value: { value: 0, unit: 'px' } } : null
    if (parsed.unit !== 'px' && parsed.unit !== 'rem') return null
    return { value: { value: parsed.value, unit: parsed.unit } }
  }

  static zIndex(raw: string): Mapped {
    if (raw.trim().toLowerCase() === 'auto') return null
    const parsed = DtcgValueMapper.numeric(raw)
    if (parsed?.unit !== '' || !Number.isInteger(parsed.value)) return null
    return { value: parsed.value }
  }

  static lineHeight(raw: string): Mapped {
    const parsed = DtcgValueMapper.numeric(raw)
    if (parsed?.unit !== '') return null
    return { value: parsed.value }
  }

  static fontWeight(raw: unknown): Mapped {
    if (typeof raw === 'string' && FONT_WEIGHT_NAMES.has(raw.trim())) return { value: raw.trim() }
    const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : Number.NaN
    return Number.isFinite(n) && n >= 1 && n <= 1000 ? { value: n } : null
  }

  static fontFamily(raw: string): Mapped {
    const names: string[] = []
    let current = ''
    let quote: string | null = null
    for (const ch of raw) {
      if (quote) {
        if (ch === quote) quote = null
        else current += ch
      } else if (ch === '"' || ch === "'") quote = ch
      else if (ch === ',') {
        names.push(current)
        current = ''
      } else current += ch
    }
    names.push(current)
    const clean = names.map((name) => name.trim()).filter(Boolean)
    if (!clean.length) return null
    return { value: clean.length === 1 ? clean[0] : clean }
  }

  static shadow(raw: string): Mapped {
    const value = raw.trim()
    if (!value || value.toLowerCase() === 'none') return null
    const layers = DtcgValueMapper.splitTopLevel(value, (ch) => ch === ',')
    const shadows: Record<string, unknown>[] = []
    for (const layer of layers) {
      const mapped = DtcgValueMapper.shadowLayer(layer)
      if (!mapped) return null
      shadows.push(mapped)
    }
    return { value: shadows.length === 1 ? shadows[0] : shadows }
  }

  private static shadowLayer(layer: string): Record<string, unknown> | null {
    let inset = false
    let color: IDtcgColor | null = null
    const lengths: string[] = []
    for (const part of DtcgValueMapper.splitTopLevel(layer, (ch) => /\s/.test(ch))) {
      if (part.toLowerCase() === 'inset') inset = true
      else if (DtcgValueMapper.numeric(part)) lengths.push(part)
      else {
        if (color) return null
        const mapped = DtcgValueMapper.cssColor(part)
        if (!mapped) return null
        color = mapped.value
      }
    }
    if (lengths.length < 2 || lengths.length > 4 || !color) return null
    const dimensions: IDtcgDimension[] = []
    for (const length of lengths) {
      const mapped = DtcgValueMapper.dimension(length)
      if (!mapped) return null
      dimensions.push(mapped.value)
    }
    const zero: IDtcgDimension = { value: 0, unit: 'px' }
    const [offsetX, offsetY, blur = zero, spread = zero] = dimensions
    return { color, offsetX, offsetY, blur, spread, ...(inset ? { inset: true } : {}) }
  }

  private static splitTopLevel(value: string, separator: (ch: string) => boolean): string[] {
    const parts: string[] = []
    let depth = 0
    let current = ''
    for (const ch of value) {
      if (ch === '(') depth++
      if (ch === ')') depth = Math.max(0, depth - 1)
      if (depth === 0 && separator(ch)) {
        parts.push(current)
        current = ''
      } else current += ch
    }
    parts.push(current)
    return parts.map((part) => part.trim()).filter(Boolean)
  }
}
