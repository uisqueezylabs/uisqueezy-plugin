/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IExportGraph, IGraphBinding, IShadowLayer, Literal } from './interfaces/graph'

const MAX_DEPTH = 8

/** Reads values out of the export graph: the binding of a mode and the value it resolves to. */
export class ExportGraphQuery {
  /** Binding key of the default mode. */
  static readonly BASE = '__base__'

  static hasAnyBinding(graph: IExportGraph, tokenId: string): boolean {
    return (graph.bindings.get(tokenId)?.size ?? 0) > 0
  }

  /** The binding a mode uses: its own, else the base one. */
  static effectiveBinding(graph: IExportGraph, tokenId: string, modeId: string | null): IGraphBinding | undefined {
    const perToken = graph.bindings.get(tokenId)
    if (!perToken) return undefined
    return (modeId ? perToken.get(modeId) : undefined) ?? perToken.get(ExportGraphQuery.BASE)
  }

  /** The value of a token in a mode (null: the default mode); references followed. */
  static resolveIn(graph: IExportGraph, tokenId: string, modeId: string | null): Literal | undefined {
    try {
      return ExportGraphQuery.resolve(graph, tokenId, modeId, [])
    } catch {
      return graph.nodes.get(tokenId)?.literal
    }
  }

  private static resolve(graph: IExportGraph, tokenId: string, modeId: string | null, stack: string[]): Literal {
    if (stack.includes(tokenId)) throw new Error('cycle')
    const node = graph.nodes.get(tokenId)
    if (!node) throw new Error('missing')
    const binding = ExportGraphQuery.effectiveBinding(graph, tokenId, modeId)
    if (!binding) return node.literal
    const follow = (targetId: string): Literal => {
      if (stack.length + 1 > MAX_DEPTH) throw new Error('too deep')
      return ExportGraphQuery.resolve(graph, targetId, modeId, [...stack, tokenId])
    }
    const value = binding.value
    if (value.kind === 'literal') return value.value
    if (value.kind === 'ref') return follow(value.tokenId)
    return value.value.map((layer) => {
      const field = (part: unknown): unknown => {
        if (typeof part === 'object' && part !== null && typeof (part as { ref?: unknown }).ref === 'string') {
          const resolved = follow((part as { ref: string }).ref)
          if (typeof resolved === 'object' && resolved !== null && 'raw' in resolved) throw new Error('raw')
          return resolved
        }
        return part
      }
      const out = {
        color: field(layer.color),
        offsetX: field(layer.offsetX),
        offsetY: field(layer.offsetY),
        blur: field(layer.blur),
        spread: field(layer.spread),
        ...(layer.inset ? { inset: true } : {}),
      }
      return out as unknown as IShadowLayer
    })
  }

  /**
   * Only these non-default modes (`axis/mode` keys); the default mode is always in. undefined: all
   * modes. Unknown keys are ignored.
   */
  static selectModes(graph: IExportGraph, requested: string[] | null | undefined): IExportGraph {
    if (requested === undefined || requested === null) return graph
    const wanted = new Set(requested.map((key) => key.toLowerCase()))
    const selected = new Set(
      graph.axes.flatMap((axis) =>
        axis.modes
          .filter((mode) => !mode.isDefault && wanted.has(`${axis.key}/${mode.key}`.toLowerCase()))
          .map((mode) => mode.id),
      ),
    )
    return {
      ...graph,
      exportAxes: graph.exportAxes
        .map((entry) => ({ ...entry, modes: entry.modes.filter((mode) => selected.has(mode.id)) }))
        .filter((entry) => entry.modes.length > 0),
    }
  }

  static hasModes(graph: IExportGraph): boolean {
    return graph.exportAxes.some((entry) => entry.modes.length > 0)
  }
}
