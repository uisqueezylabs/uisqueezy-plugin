/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFrameworkModel, ITokenRow, TokenModuleKind } from './interfaces/framework'

type Value = string | number
type Tree = { [key: string]: Tree | Value }

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/
const NUMBER = /^-?\d+(\.\d+)?$/

const key = (k: string) => (IDENTIFIER.test(k) ? k : JSON.stringify(k))

/**
 * TypeScript, JavaScript (ESM) and .d.ts token modules:
 *  - `tokens`: nested by DTCG path, default mode values.
 *  - `cssVars`: path → `var(--<css name>)`.
 *  - `modes`: axis → mode → path → value (only the values that differ).
 *  - `TokenPath`: every path.
 * Values as in CSS; unitless numbers (z-index, line height, font weight) are numbers.
 */
export class TokenModuleRenderer {
  static render(
    model: IFrameworkModel,
    kind: TokenModuleKind,
    header: (extra: string[]) => string,
    base: string,
  ): string {
    const { tokens, cssVars, modes } = TokenModuleRenderer.build(model)
    const extra =
      kind === 'js'
        ? [`Types: ${base}.tokens.d.ts (format=dts)`]
        : kind === 'dts'
          ? [`Types for ${base}.tokens.js (format=js)`]
          : []
    const sections = [header(extra)]
    const consts: Array<[string, Tree]> = [
      ['tokens', tokens],
      ['cssVars', cssVars],
      ['modes', modes],
    ]
    for (const [name, tree] of consts) {
      if (kind === 'dts') sections.push(`export declare const ${name}: ${TokenModuleRenderer.print(tree, true)};`)
      else
        sections.push(
          `export const ${name} = ${TokenModuleRenderer.print(tree, false)}${kind === 'ts' ? ' as const' : ''};`,
        )
    }
    if (kind !== 'js') sections.push('export type TokenPath = keyof typeof cssVars;')
    return `${sections.join('\n\n')}\n`
  }

  static value(row: ITokenRow, value: string): Value {
    const numeric = row.node.type === 'number' || row.node.type === 'fontWeight'
    return numeric && NUMBER.test(value.trim()) ? Number(value) : value
  }

  private static print(tree: Tree, asType: boolean, depth = 1): string {
    const entries = Object.entries(tree)
    if (!entries.length) return '{}'
    const indent = '\t'.repeat(depth)
    const lines = entries.map(([k, v]) => {
      const body = typeof v === 'object' ? TokenModuleRenderer.print(v, asType, depth + 1) : JSON.stringify(v)
      return `${indent}${asType ? 'readonly ' : ''}${key(k)}: ${body}${asType ? ';' : ','}`
    })
    return `{\n${lines.join('\n')}\n${'\t'.repeat(depth - 1)}}`
  }

  private static insert(tree: Tree, path: string[], value: Value): boolean {
    let node = tree
    for (const segment of path.slice(0, -1)) {
      const next = node[segment]
      if (next === undefined) node[segment] = {}
      else if (typeof next !== 'object') return false
      node = node[segment] as Tree
    }
    const leaf = path[path.length - 1] as string
    if (leaf in node) return false
    node[leaf] = value
    return true
  }

  private static build(model: IFrameworkModel): { tokens: Tree; cssVars: Tree; modes: Tree } {
    const tokens: Tree = {}
    const cssVars: Tree = {}
    const modes: Tree = {}
    for (const { axis, modes: axisModes } of model.axes) {
      const byMode: Tree = {}
      for (const mode of axisModes) byMode[mode.key] = {}
      modes[axis.key] = byMode
    }
    for (const row of model.rows) {
      const dotted = row.path.join('.')
      if (dotted in cssVars || !TokenModuleRenderer.insert(tokens, row.path, TokenModuleRenderer.value(row, row.value)))
        continue
      cssVars[dotted] = `var(${row.cssName})`
      for (const { axisKey, modeKey, value } of row.modes) {
        const target = (modes[axisKey] as Tree | undefined)?.[modeKey] as Tree | undefined
        if (target) target[dotted] = TokenModuleRenderer.value(row, value)
      }
    }
    return { tokens, cssVars, modes }
  }
}
