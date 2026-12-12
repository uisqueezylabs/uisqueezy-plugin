/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ExportGraphQuery } from '../local/export-graph.query'
import type { IExportGraph, IGraphMode, Literal } from '../local/interfaces/graph'
import type { IVariableEntry } from '../local/interfaces/source'
import { LiteralFormat } from '../local/literal.format'

interface IDialect {
  sigil: '$' | '@'
  name: (scssName: string) => string
  map: (name: string, pairs: Array<{ key: string; value: string }>) => string
}

const SCSS: IDialect = {
  sigil: '$',
  name: (scssName) => scssName,
  map: (name, pairs) =>
    `$${name}: (\n${pairs.map((pair) => `  "${pair.key}": ${pair.value.includes(',') ? `(${pair.value})` : pair.value},`).join('\n')}\n);`,
}

const LESS: IDialect = {
  sigil: '@',
  name: (scssName) => `@${scssName.replace(/^\$/, '')}`,
  map: (name, pairs) => `@${name}: {\n${pairs.map((pair) => `  ${pair.key}: ${pair.value};`).join('\n')}\n}`,
}

const byName = (a: IVariableEntry, b: IVariableEntry) => a.name.localeCompare(b.name)
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

interface IContext {
  graph: IExportGraph
  prefix: '--' | '$'
  /** Token id → its variable name. */
  targets: Map<string, string>
  reference: (name: string) => string
}

/**
 * CSS custom properties, SCSS and LESS variables. Aliases are written as references
 * (`var(--x)`, `$x`, `@x`); every non-default mode gets a `[data-<axis>="<mode>"]` block in CSS
 * and a map (`$theme-dark: (…)`, `@theme-dark: {…}`) in SCSS and LESS with the values that differ.
 */
export class StylesheetRenderer {
  static css(graph: IExportGraph, entries: IVariableEntry[]): string {
    const ctx = StylesheetRenderer.context(graph, entries, '--', (name) => `var(${name})`)
    const lines = (list: IVariableEntry[]) => [...list].sort(byName).map((entry) => `${entry.name}: ${entry.value};`)
    const base = entries.map((entry) => ({ ...entry, value: StylesheetRenderer.expression(ctx, entry, null) }))
    const blocks = [base.length ? `:root {\n${lines(base).join('\n')}\n}` : ':root {\n}']
    for (const { axis, modes } of graph.exportAxes) {
      for (const mode of modes) {
        const overrides = entries
          .filter((entry) => ExportGraphQuery.hasAnyBinding(graph, entry.tokenId))
          .map((entry) => ({
            ...entry,
            base: StylesheetRenderer.expression(ctx, entry, null),
            next: StylesheetRenderer.expression(ctx, entry, mode),
          }))
          .filter((line) => line.base !== line.next)
          .map(({ base: _base, next, ...entry }) => ({ ...entry, value: next }))
        if (!overrides.length) continue
        blocks.push(`[data-${axis.key}="${mode.key}"] {\n${lines(overrides).join('\n')}\n}`)
      }
    }
    return blocks.join('\n\n')
  }

  static scss(graph: IExportGraph, entries: IVariableEntry[]): string {
    return StylesheetRenderer.preprocessor(graph, entries, SCSS)
  }

  static less(graph: IExportGraph, entries: IVariableEntry[]): string {
    return StylesheetRenderer.preprocessor(graph, entries, LESS)
  }

  private static context(
    graph: IExportGraph,
    entries: IVariableEntry[],
    prefix: '--' | '$',
    reference: (name: string) => string,
  ): IContext {
    const targets = new Map<string, string>()
    for (const entry of entries) {
      if (entry.name.startsWith(prefix) && !targets.has(entry.tokenId)) targets.set(entry.tokenId, entry.name)
    }
    return { graph, prefix, targets, reference }
  }

  private static format(graph: IExportGraph, entry: IVariableEntry, value: Literal | undefined): string {
    const node = graph.nodes.get(entry.tokenId)
    if (!node || value === undefined) return entry.value
    return LiteralFormat.toString(node.type, value)
  }

  /** The value written for a variable in a mode (null: the default): a reference, a literal or the base value. */
  private static expression(ctx: IContext, entry: IVariableEntry, mode: IGraphMode | null): string {
    const { graph } = ctx
    if (!ExportGraphQuery.hasAnyBinding(graph, entry.tokenId)) return entry.value
    const binding = ExportGraphQuery.effectiveBinding(graph, entry.tokenId, mode?.id ?? null)
    if (binding?.value.kind === 'ref' && entry.name.startsWith(ctx.prefix)) {
      const target = ctx.targets.get(binding.value.tokenId)
      if (target) return ctx.reference(target)
    }
    if (!mode) return entry.value
    const value = ExportGraphQuery.resolveIn(graph, entry.tokenId, mode.id)
    if (same(value, ExportGraphQuery.resolveIn(graph, entry.tokenId, null))) return entry.value
    return StylesheetRenderer.format(graph, entry, value)
  }

  /** References after the variables they point at, otherwise by name. */
  private static topological(lines: IVariableEntry[], dependsOn: Map<string, string>): IVariableEntry[] {
    const sorted = [...lines].sort(byName)
    const named = new Map(sorted.map((line) => [line.name, line]))
    const placed = new Set<string>()
    const result: IVariableEntry[] = []
    const visit = (line: IVariableEntry, stack: Set<string>) => {
      if (placed.has(line.name) || stack.has(line.name)) return
      stack.add(line.name)
      const dependency = named.get(dependsOn.get(line.name) ?? '')
      if (dependency) visit(dependency, stack)
      placed.add(line.name)
      result.push(line)
    }
    for (const line of sorted) visit(line, new Set())
    return result
  }

  private static preprocessor(graph: IExportGraph, entries: IVariableEntry[], dialect: IDialect): string {
    const ctx = StylesheetRenderer.context(graph, entries, '$', (name) => dialect.name(name))
    const dependsOn = new Map<string, string>()
    const base = entries.map((entry) => {
      const value = StylesheetRenderer.expression(ctx, entry, null)
      if (value !== entry.value && value.startsWith(dialect.sigil)) dependsOn.set(entry.name, `$${value.slice(1)}`)
      return { ...entry, value }
    })
    const ordered = dependsOn.size ? StylesheetRenderer.topological(base, dependsOn) : [...base].sort(byName)
    if (!ordered.length) return ''
    const sections = [ordered.map((entry) => `${dialect.name(entry.name)}: ${entry.value};`).join('\n')]
    const resolved = (entry: IVariableEntry, mode: IGraphMode | null) =>
      ExportGraphQuery.resolveIn(graph, entry.tokenId, mode?.id ?? null)
    for (const { axis, modes } of graph.exportAxes) {
      for (const mode of modes) {
        const overrides = entries
          .filter((entry) => ExportGraphQuery.hasAnyBinding(graph, entry.tokenId))
          .filter((entry) => !same(resolved(entry, mode), resolved(entry, null)))
          .sort(byName)
        if (!overrides.length) continue
        const pairs = overrides.map((entry) => ({
          key: entry.name.replace(/^\$/, ''),
          value: StylesheetRenderer.format(graph, entry, resolved(entry, mode)),
        }))
        sections.push(dialect.map(`${axis.key}-${mode.key}`, pairs))
      }
    }
    return sections.join('\n\n')
  }
}
