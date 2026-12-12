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
const PACKAGE = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/

interface IDeclaration {
  /** `const val` (strings and numbers only) or `val`. */
  constant: boolean
  expression: string
  doc?: string[]
}

/**
 * Kotlin token file (Jetpack Compose):
 *  - Colors: a `TokenColors` interface, a `LightColors` object and `colors()`. An interface has no
 *    limit on the number of colors.
 *  - Sizes as `Dp` (1 px = 1 dp, 1 rem = 16 dp); font size and letter spacing as `sp`; line height
 *    as `em`; font weight as `FontWeight`; font family as the first family name.
 *  - `Shadows`: lists of `Shadow`. `ZIndex`: `Float` (Modifier.zIndex).
 *  - `Modes`: the values of the other modes that differ from the default.
 * Values with no Kotlin form are left out.
 */
export class KotlinRenderer {
  static readonly DEFAULT_PACKAGE = 'design.tokens'
  static readonly HEADER_LINES = ['Jetpack Compose. Dimensions in dp, text in sp (1 px = 1 dp, 1 rem = 16).']

  static isValidPackage(value: string): boolean {
    return PACKAGE.test(value)
  }

  /** `header`: the file header, already written with `HEADER_LINES`. */
  static render(model: INativeModel, header: string, packageName?: string): string {
    const groups = NativeModel.groups(model)
    const pkg = packageName && KotlinRenderer.isValidPackage(packageName) ? packageName : KotlinRenderer.DEFAULT_PACKAGE
    const body: string[] = []
    const imports = new Set<string>()

    for (const group of groups) {
      if (group.module === 'color') {
        const named = group.tokens.flatMap((t) => {
          const decl = KotlinRenderer.declaration(t.token, t.token.value)
          return decl ? [{ ...t, decl }] : []
        })
        if (!named.length) continue
        imports.add('androidx.compose.ui.graphics.Color')
        imports.add('androidx.compose.runtime.Composable')
        imports.add('androidx.compose.runtime.Stable')
        const members: string[] = []
        const light: string[] = []
        for (const { token, name, decl } of named) {
          const id = NativeNames.identifier(name, 'kotlin')
          if (members.length) members.push('')
          members.push(...KotlinRenderer.kdoc(NativeModel.docLines(token), INNER), `${INNER}val ${id}: Color`)
          light.push(`${INNER}override val ${id} = ${decl.expression}`)
        }
        body.push(
          ...KotlinRenderer.kdoc(['Colors of one color scheme. Use [colors] to follow the system theme.'], INDENT),
          `${INDENT}@Stable`,
          `${INDENT}interface TokenColors {`,
          ...members,
          `${INDENT}}`,
          '',
          `${INDENT}object LightColors : TokenColors {`,
          ...light,
          `${INDENT}}`,
          '',
          ...KotlinRenderer.kdoc(['Colors for the current theme (the project has no dark mode).'], INDENT),
          `${INDENT}@Composable`,
          `${INDENT}fun colors(): TokenColors = LightColors`,
          '',
        )
        continue
      }

      const lines: string[] = []
      for (const { token, name } of group.tokens) {
        const decl = KotlinRenderer.declaration(token, token.value)
        if (!decl) continue
        KotlinRenderer.trackImports(decl.expression, imports)
        if (lines.length) lines.push('')
        lines.push(...KotlinRenderer.property(name, decl, NativeModel.docLines(token), INNER))
      }
      if (lines.length) body.push(...KotlinRenderer.objectBlock(group.name, lines, INDENT), '')
    }

    const modeBlocks: string[] = []
    for (const { axisKey, modeKey, tokens } of NativeModel.modeOverrides(model)) {
      const byGroup = new Map<string, string[]>()
      for (const { token, value } of tokens) {
        const group = groups.find((g) => g.module === token.module)
        const named = group?.tokens.find((t) => t.token === token)
        const decl = KotlinRenderer.declaration(token, value)
        if (!group || !named || !decl) continue
        KotlinRenderer.trackImports(decl.expression, imports)
        const lines = byGroup.get(group.name) ?? []
        if (lines.length) lines.push('')
        lines.push(...KotlinRenderer.property(named.name, decl, [token.path.join('.')], INDENT.repeat(4)))
        byGroup.set(group.name, lines)
      }
      const modeBody: string[] = []
      for (const [groupName, lines] of byGroup) {
        if (modeBody.length) modeBody.push('')
        modeBody.push(...KotlinRenderer.objectBlock(groupName, lines, INDENT.repeat(3)))
      }
      if (!modeBody.length) continue
      if (modeBlocks.length) modeBlocks.push('')
      modeBlocks.push(
        ...KotlinRenderer.kdoc([`"${axisKey}/${modeKey}" mode: only the values that differ from the default.`], INNER),
        ...KotlinRenderer.objectBlock(NativeNames.modeType(axisKey, modeKey), modeBody, INNER),
      )
    }
    if (modeBlocks.length)
      body.push(
        ...KotlinRenderer.kdoc(['Values of non-default modes. Dark colors are in [DarkColors].'], INDENT),
        ...KotlinRenderer.objectBlock('Modes', modeBlocks, INDENT),
        '',
      )

    if (groups.some((g) => g.module === 'shadow')) {
      imports.add('androidx.compose.runtime.Immutable')
      imports.add('androidx.compose.ui.graphics.Color')
      imports.add('androidx.compose.ui.unit.Dp')
      body.push(
        ...KotlinRenderer.kdoc(
          [
            'A shadow layer. Compose has no direct spread or inset; use the values in a custom',
            'drawBehind, or offset and blur with Modifier.shadow approximations.',
          ],
          INDENT,
        ),
        `${INDENT}@Immutable`,
        `${INDENT}data class Shadow(`,
        `${INNER}val color: Color,`,
        `${INNER}val offsetX: Dp,`,
        `${INNER}val offsetY: Dp,`,
        `${INNER}val blur: Dp,`,
        `${INNER}val spread: Dp,`,
        `${INNER}val inset: Boolean = false,`,
        `${INDENT})`,
        '',
      )
    }
    while (body[body.length - 1] === '') body.pop()

    const sections = [header, `package ${pkg}`]
    if (imports.size)
      sections.push(
        [...imports]
          .sort()
          .map((i) => `import ${i}`)
          .join('\n'),
      )
    sections.push(
      [
        ...KotlinRenderer.kdoc([`Design tokens of ${model.name.replace(/[\r\n]+/g, ' ')}.`], ''),
        `object ${NativeNames.namespace(model.name)} {`,
        ...body,
        '}',
      ].join('\n'),
    )
    return `${sections.join('\n\n')}\n`
  }

  /** The declaration; null when the value has no Kotlin form. */
  private static declaration(token: INativeToken, value: unknown): IDeclaration | null {
    switch (token.type) {
      case 'color':
        return NativeModel.isColor(value) ? { constant: false, expression: KotlinRenderer.color(value) } : null
      case 'dimension':
        if (!NativeModel.isDimension(value)) return null
        // Font size and letter spacing are sp; everything else is dp
        return {
          constant: false,
          expression: KotlinRenderer.unit(NativeNames.points(value), token.module === 'typography' ? 'sp' : 'dp'),
        }
      case 'number':
        if (typeof value !== 'number') return null
        return token.module === 'typography'
          ? {
              constant: false,
              expression: KotlinRenderer.unit(value, 'em'),
              doc: ['Line height, multiple of the font size'],
            }
          : { constant: true, expression: `${num(value)}f` }
      case 'fontWeight': {
        const weight = NativeModel.fontWeight(value)
        return weight === null ? null : { constant: false, expression: `FontWeight(${Math.round(weight)})` }
      }
      case 'fontFamily': {
        const [first, ...rest] = NativeModel.fontFamilies(value)
        if (!first) return null
        return {
          constant: true,
          expression: JSON.stringify(first).replace(/\$/g, '\\$'),
          doc: rest.length ? [`Fallbacks: ${rest.join(', ')}`] : [],
        }
      }
      case 'shadow': {
        const layers = NativeModel.shadowLayers(value)
        if (!layers?.length) return null
        const dp = (dimension: { value: number; unit: string }) =>
          KotlinRenderer.unit(NativeNames.points(dimension), 'dp')
        const items = layers.map(
          (layer) =>
            `Shadow(${KotlinRenderer.color(layer.color)}, ${dp(layer.offsetX)}, ${dp(layer.offsetY)}, ${dp(layer.blur)}, ${dp(layer.spread)}${layer.inset ? ', inset = true' : ''})`,
        )
        return { constant: false, expression: `listOf(${items.join(', ')})` }
      }
      default:
        return null
    }
  }

  /** Compose `Color(0xAARRGGBB)`. */
  private static color(color: INativeColor): string {
    const hex = (n: number) =>
      Math.round(Math.min(1, Math.max(0, n)) * 255)
        .toString(16)
        .padStart(2, '0')
        .toUpperCase()
    const [r, g, b, a] = NativeModel.rgba(color)
    return `Color(0x${hex(a)}${hex(r)}${hex(g)}${hex(b)})`
  }

  private static unit(value: number, suffix: 'dp' | 'sp' | 'em'): string {
    return `${num(value)}.${suffix}`
  }

  private static kdoc(lines: string[], indent: string): string[] {
    const safe = lines.map((line) => line.replace(/\*\//g, '* /'))
    if (safe.length === 1) return [`${indent}/** ${safe[0]} */`]
    return [`${indent}/**`, ...safe.map((line) => `${indent} * ${line}`), `${indent} */`]
  }

  private static property(name: string, decl: IDeclaration, docs: string[], indent: string): string[] {
    return [
      ...KotlinRenderer.kdoc(docs.concat(decl.doc ?? []), indent),
      `${indent}${decl.constant ? 'const val' : 'val'} ${NativeNames.identifier(name, 'kotlin')} = ${decl.expression}`,
    ]
  }

  private static objectBlock(name: string, body: string[], indent: string): string[] {
    return [`${indent}object ${name} {`, ...body, `${indent}}`]
  }

  private static trackImports(expression: string, imports: Set<string>): void {
    if (/\.dp\b/.test(expression)) imports.add('androidx.compose.ui.unit.dp')
    if (/\.sp\b/.test(expression)) imports.add('androidx.compose.ui.unit.sp')
    if (/\.em\b/.test(expression)) imports.add('androidx.compose.ui.unit.em')
    if (/FontWeight\(/.test(expression)) imports.add('androidx.compose.ui.text.font.FontWeight')
    if (/Color\(/.test(expression)) imports.add('androidx.compose.ui.graphics.Color')
  }
}
