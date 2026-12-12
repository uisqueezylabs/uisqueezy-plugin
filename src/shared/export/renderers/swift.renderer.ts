/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { INativeColor, INativeModel, INativeToken } from './interfaces/native'
import { NativeModel } from './native.model'
import { NativeNames } from './native.names'

const INDENT = '    '
const INNER = INDENT.repeat(2)
const num = NativeNames.number

/** Nearest standard weight: SwiftUI and UIKit know nine. */
const WEIGHTS: Array<[number, string]> = [
  [100, 'ultraLight'],
  [200, 'thin'],
  [300, 'light'],
  [400, 'regular'],
  [500, 'medium'],
  [600, 'semibold'],
  [700, 'bold'],
  [800, 'heavy'],
  [900, 'black'],
]

interface IDeclaration {
  /** Type annotation (`CGFloat`), when the literal needs one. */
  type?: string
  expression: string
  doc?: string[]
}

const SHADOW_STRUCT = [
  `${INDENT}public struct Shadow: Sendable {`,
  `${INNER}public let color: Color`,
  `${INNER}public let x: CGFloat`,
  `${INNER}public let y: CGFloat`,
  `${INNER}public let blur: CGFloat`,
  `${INNER}public let spread: CGFloat`,
  `${INNER}public let inset: Bool`,
  '',
  `${INNER}public init(color: Color, x: CGFloat, y: CGFloat, blur: CGFloat, spread: CGFloat, inset: Bool = false) {`,
  `${INNER}${INDENT}self.color = color`,
  `${INNER}${INDENT}self.x = x`,
  `${INNER}${INDENT}self.y = y`,
  `${INNER}${INDENT}self.blur = blur`,
  `${INNER}${INDENT}self.spread = spread`,
  `${INNER}${INDENT}self.inset = inset`,
  `${INNER}}`,
  `${INDENT}}`,
]

/** File helpers for colors. `private`, so they never clash with other files. */
const HELPERS = `// MARK: - Helpers

private typealias RGBA = (Double, Double, Double, Double)

private func tokenColor(_ r: Double, _ g: Double, _ b: Double, _ a: Double = 1, dark: RGBA? = nil) -> Color {
    #if canImport(UIKit)
    if dark != nil { return Color(uiColor: tokenUIColor(r, g, b, a, dark: dark)) }
    #endif
    return Color(.sRGB, red: r, green: g, blue: b, opacity: a)
}

#if canImport(UIKit)
private func tokenUIColor(_ r: Double, _ g: Double, _ b: Double, _ a: Double = 1, dark: RGBA? = nil) -> UIColor {
    let light = UIColor(red: r, green: g, blue: b, alpha: a)
    guard let dark else { return light }
    let darkColor = UIColor(red: dark.0, green: dark.1, blue: dark.2, alpha: dark.3)
    return UIColor { traits in traits.userInterfaceStyle == .dark ? darkColor : light }
}
#endif`

/**
 * Swift token file (SwiftUI and UIKit), iOS 15 / macOS 12 and later:
 *  - `Colors` (SwiftUI `Color`) and `UIColors` (UIKit `UIColor`).
 *  - Sizes as `CGFloat` points (1 px = 1 pt, 1 rem = 16 pt); line height as a multiplier; font
 *    weight as `Font.Weight` (`UIFontWeights` for UIKit); font family as the first family name.
 *  - `Shadows`: arrays of `Shadow`, one per layer.
 *  - `Modes`: the values of the other modes that differ from the default.
 * Values with no Swift form are left out.
 */
export class SwiftRenderer {
  static readonly HEADER_LINES = [
    'SwiftUI and UIKit. Requires iOS 15 / macOS 12 or later and Swift 5.7.',
    'Dimensions are in points (1 px = 1 pt, 1 rem = 16 pt).',
  ]

  /** `header`: the file header, already written with `HEADER_LINES`. */
  static render(model: INativeModel, header: string): string {
    const groups = NativeModel.groups(model)
    const body: string[] = []
    const uiKitBlocks: string[][] = []

    for (const group of groups) {
      const lines: string[] = []
      const uiLines: string[] = []
      for (const { token, name } of group.tokens) {
        const decl = SwiftRenderer.declaration(token, token.value)
        if (!decl) continue
        const id = NativeNames.identifier(name, 'swift')
        if (lines.length) lines.push('')
        lines.push(...SwiftRenderer.property(id, decl, NativeModel.docLines(token), INNER))

        // UIKit counterparts: colors and font weights
        if (token.type === 'color' && NativeModel.isColor(token.value)) {
          if (uiLines.length) uiLines.push('')
          uiLines.push(
            ...SwiftRenderer.doc(NativeModel.docLines(token), INNER),
            `${INNER}public static let ${id} = ${SwiftRenderer.color(token.value, 'tokenUIColor')}`,
          )
        }
        const weight = token.type === 'fontWeight' ? NativeModel.fontWeight(token.value) : null
        if (weight !== null) {
          if (uiLines.length) uiLines.push('')
          uiLines.push(
            ...SwiftRenderer.doc([token.path.join('.')], INNER),
            `${INNER}public static let ${id}: UIFont.Weight = .${SwiftRenderer.weightName(weight)}`,
          )
        }
      }
      if (!lines.length) continue
      body.push(...SwiftRenderer.enumBlock(group.name, lines, INDENT), '')
      if (uiLines.length)
        uiKitBlocks.push(
          SwiftRenderer.enumBlock(group.module === 'color' ? 'UIColors' : 'UIFontWeights', uiLines, INDENT),
        )
    }

    if (uiKitBlocks.length) {
      body.push(`${INDENT}#if canImport(UIKit)`)
      uiKitBlocks.forEach((block, index) => {
        if (index) body.push('')
        body.push(...block)
      })
      body.push(`${INDENT}#endif`, '')
    }

    const modeBlocks: string[] = []
    for (const { axisKey, modeKey, tokens } of NativeModel.modeOverrides(model)) {
      const byGroup = new Map<string, string[]>()
      for (const { token, value } of tokens) {
        const group = groups.find((g) => g.module === token.module)
        const named = group?.tokens.find((t) => t.token === token)
        const decl = SwiftRenderer.declaration(token, value)
        if (!group || !named || !decl) continue
        const lines = byGroup.get(group.name) ?? []
        if (lines.length) lines.push('')
        lines.push(
          ...SwiftRenderer.property(
            NativeNames.identifier(named.name, 'swift'),
            decl,
            [token.path.join('.')],
            INDENT.repeat(4),
          ),
        )
        byGroup.set(group.name, lines)
      }
      const modeBody: string[] = []
      for (const [groupName, lines] of byGroup) {
        if (modeBody.length) modeBody.push('')
        modeBody.push(...SwiftRenderer.enumBlock(groupName, lines, INDENT.repeat(3)))
      }
      if (!modeBody.length) continue
      if (modeBlocks.length) modeBlocks.push('')
      modeBlocks.push(
        ...SwiftRenderer.doc([`"${axisKey}/${modeKey}" mode: only the values that differ from the default`], INNER),
        ...SwiftRenderer.enumBlock(NativeNames.modeType(axisKey, modeKey), modeBody, INNER),
      )
    }
    if (modeBlocks.length)
      body.push(
        ...SwiftRenderer.doc(['Values of non-default modes. Dark colors are already dynamic in Colors.'], INDENT),
        ...SwiftRenderer.enumBlock('Modes', modeBlocks, INDENT),
        '',
      )

    if (groups.some((g) => g.module === 'shadow'))
      body.push(
        ...SwiftRenderer.doc(
          [
            'A shadow layer. SwiftUI `.shadow(color:radius:x:y:)` takes blur / 2 as radius;',
            'spread and inset have no SwiftUI equivalent and are kept for custom drawing.',
          ],
          INDENT,
        ),
        ...SHADOW_STRUCT,
        '',
      )
    while (body[body.length - 1] === '') body.pop()

    const sections = [
      header,
      ['import SwiftUI', '#if canImport(UIKit)', 'import UIKit', '#endif'].join('\n'),
      [
        `/// Design tokens of ${model.name.replace(/[\r\n]+/g, ' ')}.`,
        `public enum ${NativeNames.namespace(model.name)} {`,
        ...body,
        '}',
      ].join('\n'),
      HELPERS,
    ]
    return `${sections.join('\n\n')}\n`
  }

  /** The SwiftUI declaration; null when the value has no Swift form. */
  private static declaration(token: INativeToken, value: unknown): IDeclaration | null {
    switch (token.type) {
      case 'color':
        return NativeModel.isColor(value) ? { expression: SwiftRenderer.color(value, 'tokenColor'), doc: [] } : null
      case 'dimension':
        return NativeModel.isDimension(value) ? { type: 'CGFloat', expression: num(NativeNames.points(value)) } : null
      case 'number':
        if (typeof value !== 'number') return null
        return token.module === 'typography'
          ? { type: 'CGFloat', expression: num(value), doc: ['Line height multiplier'] }
          : { type: 'Double', expression: num(value) }
      case 'fontWeight': {
        const weight = NativeModel.fontWeight(value)
        if (weight === null) return null
        return { type: 'Font.Weight', expression: `.${SwiftRenderer.weightName(weight)}`, doc: [`Weight ${weight}`] }
      }
      case 'fontFamily': {
        const [first, ...rest] = NativeModel.fontFamilies(value)
        if (!first) return null
        return { expression: JSON.stringify(first), doc: rest.length ? [`Fallbacks: ${rest.join(', ')}`] : [] }
      }
      case 'shadow': {
        const layers = NativeModel.shadowLayers(value)
        if (!layers?.length) return null
        const points = (dimension: { value: number; unit: string }) => num(NativeNames.points(dimension))
        const items = layers.map(
          (layer) =>
            `Shadow(color: ${SwiftRenderer.color(layer.color, 'tokenColor')}, x: ${points(layer.offsetX)}, y: ${points(layer.offsetY)}, blur: ${points(layer.blur)}, spread: ${points(layer.spread)}${layer.inset ? ', inset: true' : ''})`,
        )
        return { type: '[Shadow]', expression: `[${items.join(', ')}]` }
      }
      default:
        return null
    }
  }

  private static color(color: INativeColor, fn: 'tokenColor' | 'tokenUIColor'): string {
    const [r, g, b, a] = NativeModel.rgba(color).map(num)
    return `${fn}(${r}, ${g}, ${b}${a === '1' ? '' : `, ${a}`})`
  }

  private static weightName(weight: number): string {
    return WEIGHTS.reduce((best, entry) => (Math.abs(entry[0] - weight) < Math.abs(best[0] - weight) ? entry : best))[1]
  }

  private static doc(lines: string[], indent: string): string[] {
    return lines.map((line) => `${indent}/// ${line}`)
  }

  private static property(id: string, decl: IDeclaration, docs: string[], indent: string): string[] {
    return [
      ...SwiftRenderer.doc(docs.concat(decl.doc ?? []), indent),
      `${indent}public static let ${id}${decl.type ? `: ${decl.type}` : ''} = ${decl.expression}`,
    ]
  }

  private static enumBlock(name: string, body: string[], indent: string): string[] {
    return [`${indent}public enum ${name} {`, ...body, `${indent}}`]
  }
}
