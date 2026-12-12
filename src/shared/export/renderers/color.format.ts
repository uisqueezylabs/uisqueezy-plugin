/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ExportColorFormat } from '@/types'

/** sRGB, channels 0–1. */
interface IRgba {
  r: number
  g: number
  b: number
  a: number
}

const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const FUNCTION = /^(rgba?|oklch)\(\s*([^)]*)\)$/i

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
/** Fixed digits, trailing zeros dropped. */
const trim = (n: number, digits: number) => {
  const fixed = n.toFixed(digits)
  return fixed.includes('.') ? fixed.replace(/0+$/, '').replace(/\.$/, '') : fixed
}
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

/** Reads CSS colors (hex, rgb(), oklch()) and writes them as HEX, RGB, HSL, OKLCH or Display P3. */
export class ColorFormat {
  static parse(text: string): IRgba | null {
    const value = text.trim()
    const hex = HEX.exec(value)
    if (hex) {
      let digits = hex[1] ?? ''
      if (digits.length <= 4) digits = [...digits].map((digit) => digit + digit).join('')
      const channel = (i: number) => Number.parseInt(digits.slice(i, i + 2), 16) / 255
      return { r: channel(0), g: channel(2), b: channel(4), a: digits.length === 8 ? channel(6) : 1 }
    }
    const fn = FUNCTION.exec(value)
    if (!fn) return null
    const [main, alphaText] = (fn[2] ?? '').split('/')
    let parts = (main ?? '').split(/[\s,]+/).filter(Boolean)
    let alpha: string | null = alphaText !== undefined ? alphaText.trim() : null
    if (alphaText === undefined && parts.length === 4) {
      alpha = parts[3] ?? null
      parts = parts.slice(0, 3)
    }
    if (parts.length !== 3) return null
    const a = alpha === null ? 1 : ColorFormat.number(alpha)
    if (a === null) return null
    if ((fn[1] ?? '').toLowerCase() === 'oklch') {
      const l = ColorFormat.number(parts[0] ?? '')
      const c = ColorFormat.number(parts[1] ?? '')
      const h = ColorFormat.number((parts[2] ?? '').replace(/deg$/i, ''))
      if (l === null || c === null || h === null) return null
      return ColorFormat.fromOklch(l, c, h, a)
    }
    const [r, g, b] = parts.map((part) => ColorFormat.number(part, 255))
    if (r == null || g == null || b == null) return null
    return { r, g, b, a }
  }

  static format(color: IRgba, format: ExportColorFormat): string {
    const alpha = clamp01(color.a)
    const withAlpha = (body: string) => (alpha < 1 ? `${body} / ${trim(alpha, 3)}` : body)
    const srgb = { r: clamp01(color.r), g: clamp01(color.g), b: clamp01(color.b), a: alpha }
    switch (format) {
      case 'hex': {
        const byte = (n: number) =>
          Math.round(n * 255)
            .toString(16)
            .padStart(2, '0')
        return `#${byte(srgb.r)}${byte(srgb.g)}${byte(srgb.b)}${alpha < 1 ? byte(alpha) : ''}`
      }
      case 'rgb':
        return `rgb(${withAlpha([srgb.r, srgb.g, srgb.b].map((n) => Math.round(n * 255)).join(' '))})`
      case 'hsl': {
        const [h, s, l] = ColorFormat.toHsl(srgb)
        return `hsl(${withAlpha(`${trim(h, 1)} ${trim(s * 100, 1)}% ${trim(l * 100, 1)}%`)})`
      }
      case 'oklch': {
        const [l, c, h] = ColorFormat.toOklch(srgb)
        return `oklch(${withAlpha(`${trim(l * 100, 2)}% ${trim(c, 4)} ${trim(h, 2)}`)})`
      }
      case 'p3':
        return `color(display-p3 ${withAlpha(
          ColorFormat.toP3(srgb)
            .map((n) => trim(clamp01(n), 4))
            .join(' '),
        )})`
    }
  }

  /** The color in another format, or null when the text is not a color. */
  static convert(text: string, format: ExportColorFormat): string | null {
    const color = ColorFormat.parse(text)
    return color ? ColorFormat.format(color, format) : null
  }

  private static number(token: string, scale = 1): number | null {
    const text = token.trim()
    if (!text) return null
    const value = text.endsWith('%') ? Number(text.slice(0, -1)) / 100 : Number(text) / scale
    return Number.isFinite(value) ? value : null
  }

  private static fromOklch(l: number, c: number, h: number, a: number): IRgba {
    const rad = (h * Math.PI) / 180
    const A = c * Math.cos(rad)
    const B = c * Math.sin(rad)
    const l_ = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3
    const m_ = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3
    const s_ = (l - 0.0894841775 * A - 1.291485548 * B) ** 3
    return {
      r: toGamma(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_),
      g: toGamma(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_),
      b: toGamma(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_),
      a,
    }
  }

  private static toOklch({ r, g, b }: IRgba): [number, number, number] {
    const [lr, lg, lb] = [r, g, b].map(toLinear) as [number, number, number]
    const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
    const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
    const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    const C = Math.sqrt(A * A + B * B)
    const H = C < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360
    return [L, C, H]
  }

  private static toHsl({ r, g, b }: IRgba): [number, number, number] {
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2
    const d = max - min
    if (d === 0) return [0, 0, l]
    const s = d / (1 - Math.abs(2 * l - 1))
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
    return [(h * 60 + 360) % 360, s, l]
  }

  private static toP3({ r, g, b }: IRgba): [number, number, number] {
    const [lr, lg, lb] = [r, g, b].map(toLinear) as [number, number, number]
    const x = 0.4123907993 * lr + 0.3575843394 * lg + 0.1804807884 * lb
    const y = 0.2126390059 * lr + 0.7151686788 * lg + 0.0721923054 * lb
    const z = 0.0193308187 * lr + 0.1191947798 * lg + 0.9505321522 * lb
    return [
      toGamma(2.4934969119 * x - 0.9313836179 * y - 0.4027107845 * z),
      toGamma(-0.8294889696 * x + 1.7626640603 * y + 0.0236246858 * z),
      toGamma(0.0358458302 * x - 0.0761723893 * y + 0.956884524 * z),
    ]
  }
}
