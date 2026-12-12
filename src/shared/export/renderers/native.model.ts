/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { DtcgValueMapper } from '../local/dtcg-value.mapper'
import { ExportGraphQuery } from '../local/export-graph.query'
import type { IExportGraph } from '../local/interfaces/graph'
import type { IDtcgTree } from '../local/interfaces/source'
import { DtcgRenderer } from './dtcg.renderer'
import type {
  INamedToken,
  INativeColor,
  INativeDimension,
  INativeGroup,
  INativeModel,
  INativeModeOverride,
  INativeModeValue,
  INativeShadowLayer,
  INativeToken,
} from './interfaces/native'
import { NameRegistry } from './name.registry'
import { NativeNames } from './native.names'

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const WEIGHT_KEYWORDS: Record<string, number> = {
  thin: 100,
  hairline: 100,
  'extra-light': 200,
  extralight: 200,
  'ultra-light': 200,
  light: 300,
  normal: 400,
  regular: 400,
  medium: 500,
  'semi-bold': 600,
  semibold: 600,
  'demi-bold': 600,
  bold: 700,
  'extra-bold': 800,
  extrabold: 800,
  'ultra-bold': 800,
  black: 900,
  heavy: 900,
}

/**
 * The input of the Swift and Kotlin files: the tokens of the DTCG export with typed values
 * (color components, px/rem sizes, shadow layers), so CSS text is never parsed back. Tokens with
 * no DTCG form are left out, as in the DTCG file. Modes: the values that differ from the default.
 * Figma variables carry no light/dark color scheme, so every mode goes to the `Modes` group.
 */
export class NativeModel {
  /** `graph`: the source graph with the chosen modes. Marks aliases on `tree`. */
  static build(tree: IDtcgTree, graph: IExportGraph, name: string): INativeModel {
    DtcgRenderer.annotate(tree, graph)
    const paths = DtcgRenderer.paths(tree)
    const tokens: INativeToken[] = []
    for (const token of tree.tokens) {
      if (token.type === 'typography') continue
      const path = paths.get(token.id) ?? token.path
      const modes: INativeModeValue[] = []
      if (ExportGraphQuery.hasAnyBinding(graph, token.id)) {
        for (const { axis, modes: axisModes } of graph.exportAxes) {
          for (const mode of axisModes) {
            const literal = ExportGraphQuery.resolveIn(graph, token.id, mode.id)
            if (literal === undefined) continue
            const mapped = DtcgValueMapper.map(token.type, token.module, literal)
            if (!mapped || same(mapped.value, token.value)) continue
            modes.push({ axisKey: axis.key, modeKey: mode.key, value: mapped.value })
          }
        }
      }
      const aliasOf = token.alias ? paths.get(token.alias)?.join('.') : undefined
      tokens.push({
        id: token.id,
        module: token.module,
        type: token.type,
        path,
        value: token.value,
        ...(aliasOf ? { aliasOf } : {}),
        modes,
        ...(token.description ? { description: token.description } : {}),
      })
    }
    tokens.sort(
      (a, b) =>
        DtcgRenderer.MODULE_ORDER.indexOf(a.module) - DtcgRenderer.MODULE_ORDER.indexOf(b.module) ||
        a.path.join('.').localeCompare(b.path.join('.')),
    )
    return { name, tokens, axes: graph.exportAxes }
  }

  /** Tokens by module, each with a name that is unique in its group. */
  static groups(model: INativeModel): INativeGroup[] {
    const registry = new NameRegistry()
    const byModule = new Map<string, INamedToken[]>()
    for (const token of model.tokens) {
      const name = registry.claim(token.module, NativeNames.property(token.path, token.module))
      const list = byModule.get(token.module) ?? []
      list.push({ token, name })
      byModule.set(token.module, list)
    }
    return DtcgRenderer.MODULE_ORDER.filter((module) => byModule.has(module)).map((module) => ({
      module,
      name: NativeNames.group(module),
      tokens: byModule.get(module) ?? [],
    }))
  }

  /** Per axis and mode, in their order: the tokens whose value differs from the default. */
  static modeOverrides(model: INativeModel): INativeModeOverride[] {
    const overrides: INativeModeOverride[] = []
    for (const { axis, modes } of model.axes) {
      for (const mode of modes) {
        const tokens = model.tokens.flatMap((token) => {
          const found = token.modes.find((m) => m.axisKey === axis.key && m.modeKey === mode.key)
          return found ? [{ token, value: found.value }] : []
        })
        if (tokens.length) overrides.push({ axisKey: axis.key, modeKey: mode.key, tokens })
      }
    }
    return overrides
  }

  /** The comment of a token: its path, its description and the token it points at. */
  static docLines(token: INativeToken): string[] {
    const safe = (text: string) =>
      text
        .replace(/\*\//g, '* /')
        .replace(/[\r\n]+/g, ' ')
        .trim()
    return [
      token.path.join('.'),
      ...(token.description ? [safe(token.description)] : []),
      ...(token.aliasOf ? [`Alias of ${token.aliasOf}`] : []),
    ]
  }

  static isColor(value: unknown): value is INativeColor {
    return isObject(value) && 'components' in value
  }

  static isDimension(value: unknown): value is INativeDimension {
    return isObject(value) && 'unit' in value && 'value' in value
  }

  static shadowLayers(value: unknown): INativeShadowLayer[] | null {
    const layers = Array.isArray(value) ? value : [value]
    return layers.every((layer) => isObject(layer) && 'offsetX' in layer) ? (layers as INativeShadowLayer[]) : null
  }

  /** Font families in order; native code takes the first one. */
  static fontFamilies(value: unknown): string[] {
    if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string')
    if (typeof value !== 'string') return []
    return value
      .split(',')
      .map((part) => part.trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean)
  }

  /** Font weight as a number from 1 to 1000 (keywords too); null when unreadable. */
  static fontWeight(value: unknown): number | null {
    const clamp = (n: number) => Math.min(1000, Math.max(1, n))
    if (typeof value === 'number' && Number.isFinite(value)) return clamp(value)
    if (typeof value !== 'string') return null
    const keyword = WEIGHT_KEYWORDS[value.trim().toLowerCase()]
    if (keyword) return keyword
    const parsed = Number(value)
    return Number.isFinite(parsed) ? clamp(parsed) : null
  }

  /** sRGB components from 0 to 1, and alpha (1 when missing). */
  static rgba(color: INativeColor): [number, number, number, number] {
    const [r, g, b] = color.components
    return [r, g, b, color.alpha ?? 1]
  }
}
