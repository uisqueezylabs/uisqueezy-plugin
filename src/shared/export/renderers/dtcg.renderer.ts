/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { DtcgValueMapper } from '../local/dtcg-value.mapper'
import { ExportGraphQuery } from '../local/export-graph.query'
import type { IExportGraph, IGraphBinding, IGraphMode, ShadowField, TokenModule } from '../local/interfaces/graph'
import type { IDtcgToken, IDtcgTree } from '../local/interfaces/source'

const SHADOW_FIELDS: readonly ShadowField[] = ['color', 'offsetX', 'offsetY', 'blur', 'spread']
const EXTENSION = 'com.uisqueezy'
const SEPARATOR = '\u0000'

type Group = Record<string, unknown>
type LayerAliases = Array<Partial<Record<ShadowField, string>>>

const pathKey = (path: string[]) => path.join(SEPARATOR)
const aliasOf = (path: string[]) => `{${path.join('.')}}`
const isRef = (part: unknown): part is { ref: string } =>
  typeof part === 'object' && part !== null && typeof (part as { ref?: unknown }).ref === 'string'

/** Path segments DTCG reserves (`.`, `{`, `}` and a leading `$`) become `_`. */
const escapeSegment = (segment: string) => {
  const escaped = segment.replace(/[.{}]/g, '_')
  return escaped.startsWith('$') ? `_${escaped.slice(1)}` : escaped
}

/** W3C Design Tokens (DTCG) files: the tokens document and the resolver with one modifier per mode axis. */
export class DtcgRenderer {
  /** Order of the token modules in every export. */
  static readonly MODULE_ORDER: readonly TokenModule[] = [
    'color',
    'typography',
    'spacing',
    'size',
    'radii',
    'shadow',
    'zIndex',
    'breakpoint',
  ]

  /** `tokens.tokens.json`: default mode values; aliases as `{path}` references. */
  static document(tree: IDtcgTree, graph: IExportGraph): string {
    DtcgRenderer.annotate(tree, graph)
    return `${JSON.stringify(DtcgRenderer.serialize(tree).document, null, 2)}\n`
  }

  /** `tokens.resolver.json` (DTCG Resolver Module 2025.10). */
  static resolver(tree: IDtcgTree, graph: IExportGraph, name?: string): string {
    DtcgRenderer.annotate(tree, graph)
    const { document: base, paths } = DtcgRenderer.serialize(tree)
    const document: Group = {
      version: '2025.10',
      ...(name ? { name } : {}),
      sets: { base: { sources: [base] } },
    }
    const resolutionOrder: Array<Record<string, string>> = [{ $ref: '#/sets/base' }]
    const modifiers: Group = {}
    for (const { axis, modes } of graph.exportAxes) {
      if (!modes.length) continue
      const defaultMode = axis.modes.find((mode) => mode.isDefault)
      const contexts: Record<string, unknown[]> = { [defaultMode?.key ?? 'default']: [] }
      for (const mode of modes) {
        const overrides = DtcgRenderer.modeOverrides(tree, graph, mode, paths)
        contexts[mode.key] = Object.keys(overrides).length ? [overrides] : []
      }
      modifiers[axis.key] = { ...(defaultMode ? { default: defaultMode.key } : {}), contexts }
      resolutionOrder.push({ $ref: `#/modifiers/${axis.key}` })
    }
    if (Object.keys(modifiers).length) document.modifiers = modifiers
    document.resolutionOrder = resolutionOrder
    return `${JSON.stringify(document, null, 2)}\n`
  }

  /** Final path of every token (escaped, collisions renamed); tokens that are also groups are left out. */
  static paths(tree: IDtcgTree): Map<string, string[]> {
    return DtcgRenderer.serialize(tree).paths
  }

  private static layerAliases(binding: IGraphBinding): LayerAliases {
    if (binding.value.kind !== 'composite') return []
    return binding.value.value.map((layer) => {
      const refs: Partial<Record<ShadowField, string>> = {}
      for (const field of SHADOW_FIELDS) {
        const part = layer[field]
        if (isRef(part)) refs[field] = part.ref
      }
      return refs
    })
  }

  /** Marks tokens whose default value is a reference. */
  static annotate(tree: IDtcgTree, graph: IExportGraph): void {
    for (const token of tree.tokens) {
      const base = graph.bindings.get(token.id)?.get(ExportGraphQuery.BASE)
      if (!base) continue
      if (base.value.kind === 'ref') token.alias = base.value.tokenId
      else if (base.value.kind === 'composite') {
        const layerAliases = DtcgRenderer.layerAliases(base)
        if (layerAliases.some((refs) => Object.keys(refs).length)) token.layerAliases = layerAliases
      }
    }
  }

  private static serialize(tree: IDtcgTree): { document: Group; paths: Map<string, string[]> } {
    const finalPaths = new Map<IDtcgToken, string[]>()
    for (const token of tree.tokens) finalPaths.set(token, token.path.map(escapeSegment))

    const taken = new Set([...finalPaths.values()].map(pathKey))
    const byPath = new Map<string, IDtcgToken[]>()
    for (const token of [...tree.tokens].sort((a, b) => a.order - b.order)) {
      const key = pathKey(finalPaths.get(token) as string[])
      byPath.set(key, [...(byPath.get(key) ?? []), token])
    }
    for (const tokens of byPath.values()) {
      for (const token of tokens.slice(1)) {
        const base = finalPaths.get(token) as string[]
        const parent = base.slice(0, -1)
        const leaf = base[base.length - 1]
        let n = 2
        while (taken.has(pathKey([...parent, `${leaf}_${n}`]))) n++
        const renamed = [...parent, `${leaf}_${n}`]
        taken.add(pathKey(renamed))
        finalPaths.set(token, renamed)
      }
    }

    const groupKeys = new Set<string>()
    for (const path of finalPaths.values()) {
      for (let i = 1; i < path.length; i++) groupKeys.add(pathKey(path.slice(0, i)))
    }
    const paths = new Map<string, string[]>()
    for (const token of tree.tokens) {
      const path = finalPaths.get(token) as string[]
      if (!groupKeys.has(pathKey(path)) && !paths.has(token.id)) paths.set(token.id, path)
    }

    const document: Group = {}
    for (const module of DtcgRenderer.MODULE_ORDER) {
      for (const token of tree.tokens) {
        if (token.module !== module) continue
        const path = finalPaths.get(token) as string[]
        if (groupKeys.has(pathKey(path))) continue
        let group = document
        for (const segment of path.slice(0, -1)) {
          group[segment] ??= {}
          group = group[segment] as Group
        }
        const originalName = token.path[token.path.length - 1]
        const finalName = path[path.length - 1]
        group[finalName as string] = {
          $type: token.type,
          $value: DtcgRenderer.aliasedValue(token, paths),
          ...(token.description ? { $description: token.description } : {}),
          $extensions: {
            [EXTENSION]: {
              id: token.id,
              source: 'custom',
              module: token.module,
              path: token.originalPath,
              ...(originalName !== finalName ? { originalName } : {}),
            },
          },
        }
      }
    }
    return { document, paths }
  }

  private static aliasedValue(token: IDtcgToken, paths: Map<string, string[]>): unknown {
    if (token.alias) {
      const target = paths.get(token.alias)
      return target ? aliasOf(target) : token.value
    }
    if (token.fieldAliases && Object.keys(token.fieldAliases).length) {
      const next: Group = { ...(token.value as Group) }
      for (const [field, targetId] of Object.entries(token.fieldAliases)) {
        const target = targetId ? paths.get(targetId) : undefined
        if (target) next[field] = aliasOf(target)
      }
      return next
    }
    if (!token.layerAliases?.length) return token.value
    return DtcgRenderer.withLayerAliases(token.value, token.layerAliases, paths)
  }

  private static withLayerAliases(value: unknown, layerAliases: LayerAliases, paths: Map<string, string[]>): unknown {
    const layers = Array.isArray(value) ? value : [value]
    const aliased = layers.map((layer, index) => {
      const next: Group = { ...(layer as Group) }
      for (const field of SHADOW_FIELDS) {
        const targetId = layerAliases[index]?.[field]
        const target = targetId ? paths.get(targetId) : undefined
        if (target) next[field] = aliasOf(target)
      }
      return next
    })
    return Array.isArray(value) ? aliased : aliased[0]
  }

  private static modeOverrides(
    tree: IDtcgTree,
    graph: IExportGraph,
    mode: IGraphMode,
    paths: Map<string, string[]>,
  ): Group {
    const root: Group = {}
    for (const token of tree.tokens) {
      const path = paths.get(token.id)
      if (!path || !ExportGraphQuery.hasAnyBinding(graph, token.id)) continue
      const value = DtcgRenderer.modeValue(token, graph, mode, paths)
      if (value === undefined) continue
      if (JSON.stringify(value) === JSON.stringify(DtcgRenderer.baseValue(token, graph, paths))) continue
      let group = root
      for (const segment of path.slice(0, -1)) {
        group[segment] ??= {}
        group = group[segment] as Group
      }
      group[path[path.length - 1] as string] = { $type: token.type, $value: value }
    }
    return root
  }

  private static baseValue(token: IDtcgToken, graph: IExportGraph, paths: Map<string, string[]>): unknown {
    const base = graph.bindings.get(token.id)?.get(ExportGraphQuery.BASE)
    if (base?.value.kind === 'ref') {
      const target = paths.get(base.value.tokenId)
      if (target) return aliasOf(target)
    }
    if (base?.value.kind === 'composite' && token.layerAliases) {
      return DtcgRenderer.withLayerAliases(token.value, DtcgRenderer.layerAliases(base), paths)
    }
    return token.value
  }

  private static modeValue(
    token: IDtcgToken,
    graph: IExportGraph,
    mode: IGraphMode,
    paths: Map<string, string[]>,
  ): unknown {
    const binding = ExportGraphQuery.effectiveBinding(graph, token.id, mode.id)
    if (binding?.value.kind === 'ref') {
      const target = paths.get(binding.value.tokenId)
      if (target) return aliasOf(target)
    }
    const literal = ExportGraphQuery.resolveIn(graph, token.id, mode.id)
    if (literal === undefined) return undefined
    const mapped = DtcgValueMapper.map(token.type, token.module, literal)
    if (!mapped) return undefined
    if (binding?.value.kind === 'composite') {
      return DtcgRenderer.withLayerAliases(mapped.value, DtcgRenderer.layerAliases(binding), paths)
    }
    return mapped.value
  }
}
