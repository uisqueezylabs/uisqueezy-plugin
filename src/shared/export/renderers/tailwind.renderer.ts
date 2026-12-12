/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFrameworkModel, ITokenRow } from './interfaces/framework'

/** Theme namespaces, in output order. */
const NAMESPACES = [
  'color',
  'font',
  'text',
  'font-weight',
  'tracking',
  'leading',
  'spacing',
  'radius',
  'shadow',
  'breakpoint',
] as const
type Namespace = (typeof NAMESPACES)[number]

const TYPOGRAPHY_NAMESPACES: Record<string, Namespace> = {
  fontSize: 'text',
  lineHeight: 'leading',
  letterSpacing: 'tracking',
  fontWeight: 'font-weight',
  fontFamily: 'font',
}

const MODULE_NAMESPACES: Record<string, Namespace> = {
  color: 'color',
  spacing: 'spacing',
  radii: 'radius',
  shadow: 'shadow',
  breakpoint: 'breakpoint',
}

/** Path segments that only group tokens and are dropped from the short name. */
const STRUCTURAL = new Set([
  'palette',
  'status',
  'core',
  'custom',
  'base',
  'font-size',
  'line-height',
  'letter-spacing',
  'font-weight',
  'font-family',
  'paragraph-spacing',
  'fontSize',
  'lineHeight',
  'letterSpacing',
  'fontWeight',
  'fontFamily',
])

const KIND_PREFIX = /^(font-size|line-height|letter-spacing|font-weight|font-family)-/
const BREAKPOINT_VALUE = /^\d*\.?\d+(px|rem|em)$/
/** Tailwind's default spacing step (`p-4` = 4 × --spacing), put back after a reset. */
const SPACING_BASE = '0.25rem'

interface IMapped {
  row: ITokenRow
  namespace: Namespace
  name: string
}

const slugSegment = (segment: string) =>
  segment
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

const joinWords = (segments: string[]) => {
  const words = segments.map(slugSegment).filter(Boolean)
  return words.filter((word, i) => word !== words[i - 1]).join('-')
}

const displayPath = (row: ITokenRow) => row.path.join('.')

/**
 * Tailwind CSS v4: the CSS export as it is, then an `@theme inline` block whose variables point at
 * the tokens (`--color-primary: var(--color-primary)`), so utility classes follow the mode selectors.
 * Breakpoints are written with their default value (media queries do not read `var()`).
 */
export class TailwindRenderer {
  static render(model: IFrameworkModel, header: string, options: { resetDefaults?: boolean } = {}): string {
    const declarations: Array<{ namespace: Namespace; line: string }> = []
    for (const mapped of TailwindRenderer.names(model.rows)) {
      const value = TailwindRenderer.themeValue(mapped)
      if (value === null) continue
      declarations.push({ namespace: mapped.namespace, line: `\t--${mapped.namespace}-${mapped.name}: ${value};` })
    }
    const order = (namespace: Namespace) => NAMESPACES.indexOf(namespace)
    declarations.sort((a, b) => order(a.namespace) - order(b.namespace) || a.line.localeCompare(b.line))

    const resets: string[] = []
    if (options.resetDefaults) {
      for (const namespace of NAMESPACES.filter((n) => declarations.some((d) => d.namespace === n))) {
        resets.push(`\t--${namespace}-*: initial;`)
        if (namespace === 'spacing') resets.push(`\t--spacing: ${SPACING_BASE};`)
      }
    }
    const sections = [
      header,
      model.css.trim(),
      ...(declarations.length || resets.length
        ? [['@theme inline {', ...resets, ...declarations.map((d) => d.line), '}'].join('\n')]
        : []),
    ]
    return `${sections.join('\n\n')}\n`
  }

  /** Short name: grouping segments dropped; a numeric leaf (a tone) keeps its parent (`blue-500`). */
  static shortName(path: string[]): string {
    const rest = path.slice(1).filter((segment) => !STRUCTURAL.has(segment) && !STRUCTURAL.has(segment.toLowerCase()))
    if (!rest.length) return ''
    const leaf = rest[rest.length - 1] as string
    const parts = /^\d+$/.test(leaf) && rest.length > 1 ? [rest[rest.length - 2] as string, leaf] : [leaf]
    return joinWords(parts).replace(KIND_PREFIX, '')
  }

  static fullName(path: string[]): string {
    return joinWords(path.slice(1))
  }

  static namespaceOf(row: ITokenRow): Namespace | null {
    if (row.node.module === 'typography') {
      return row.typographyKind ? (TYPOGRAPHY_NAMESPACES[row.typographyKind] ?? null) : null
    }
    return MODULE_NAMESPACES[row.node.module] ?? null
  }

  /**
   * Theme variable names. Tokens whose short names collide in a namespace all take their full name;
   * if full names still collide, the first by path stays and the others are left out.
   */
  static names(rows: ITokenRow[]): IMapped[] {
    const groups = new Map<string, Array<{ row: ITokenRow; namespace: Namespace; short: string }>>()
    for (const row of rows) {
      const namespace = TailwindRenderer.namespaceOf(row)
      if (!namespace) continue
      const short = TailwindRenderer.shortName(row.path)
      const key = `${namespace}|${short}`
      groups.set(key, [...(groups.get(key) ?? []), { row, namespace, short }])
    }
    const proposed: IMapped[] = []
    for (const group of groups.values()) {
      const [first] = group
      if (group.length === 1 && first?.short) {
        proposed.push({ row: first.row, namespace: first.namespace, name: first.short })
        continue
      }
      for (const candidate of group) {
        proposed.push({
          row: candidate.row,
          namespace: candidate.namespace,
          name: TailwindRenderer.fullName(candidate.row.path),
        })
      }
    }
    const used = new Set<string>()
    const result: IMapped[] = []
    for (const mapped of proposed.sort((a, b) => displayPath(a.row).localeCompare(displayPath(b.row)))) {
      const variable = `--${mapped.namespace}-${mapped.name}`
      if (!mapped.name || used.has(variable)) continue
      used.add(variable)
      result.push(mapped)
    }
    return result
  }

  private static themeValue(mapped: IMapped): string | null {
    if (mapped.namespace !== 'breakpoint') return `var(${mapped.row.cssName})`
    const value = mapped.row.value.trim()
    return BREAKPOINT_VALUE.test(value) ? value : null
  }
}
