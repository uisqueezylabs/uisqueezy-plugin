/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type {
  IColorLiteral,
  IDimensionLiteral,
  IRawLiteral,
  IShadowLayer,
  Literal,
  TokenType,
} from './interfaces/graph'

/** How a token value is written in CSS, SCSS and LESS (and as the base of every other format). */
export class LiteralFormat {
  static isRaw(value: unknown): value is IRawLiteral {
    return typeof value === 'object' && value !== null && 'raw' in value
  }

  /** At most six decimals, no trailing zeros. */
  static number(value: number): string {
    return String(Number(value.toFixed(6)))
  }

  static color(color: IColorLiteral): string {
    if (color.alpha === undefined || color.alpha >= 1) return color.hex
    const [r, g, b] = color.components.map((channel) => Math.round(channel * 255))
    return `rgba(${r}, ${g}, ${b}, ${LiteralFormat.number(color.alpha)})`
  }

  static dimension(dimension: IDimensionLiteral): string {
    return `${LiteralFormat.number(dimension.value)}${dimension.unit}`
  }

  static shadow(layers: IShadowLayer[]): string {
    return layers
      .map((layer) =>
        [
          layer.inset ? 'inset' : null,
          LiteralFormat.dimension(layer.offsetX),
          LiteralFormat.dimension(layer.offsetY),
          LiteralFormat.dimension(layer.blur),
          LiteralFormat.dimension(layer.spread),
          LiteralFormat.color(layer.color),
        ]
          .filter(Boolean)
          .join(' '),
      )
      .join(', ')
  }

  static toString(type: TokenType, literal: Literal): string {
    if (LiteralFormat.isRaw(literal)) return literal.raw
    switch (type) {
      case 'color':
        return LiteralFormat.color(literal as IColorLiteral)
      case 'dimension':
        return LiteralFormat.dimension(literal as IDimensionLiteral)
      case 'number':
      case 'fontWeight':
        return typeof literal === 'number' ? LiteralFormat.number(literal) : String(literal)
      case 'fontFamily':
        return String(literal)
      case 'shadow':
        return Array.isArray(literal) ? LiteralFormat.shadow(literal) : String(literal)
    }
  }
}
