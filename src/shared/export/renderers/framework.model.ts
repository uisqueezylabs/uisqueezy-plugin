/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { PresetKey } from '@contract/v3'
import { ExportGraphQuery } from '../local/export-graph.query'
import type { IExportGraph, IGraphNode } from '../local/interfaces/graph'
import type { IExportSource } from '../local/interfaces/source'
import { LiteralFormat } from '../local/literal.format'
import { DtcgRenderer } from './dtcg.renderer'
import type { IFrameworkModel, ITokenRow, TypographyKind } from './interfaces/framework'
import { StylesheetRenderer } from './stylesheet.renderer'

const TYPOGRAPHY_KINDS: ReadonlySet<string> = new Set([
  'fontSize',
  'fontWeight',
  'lineHeight',
  'letterSpacing',
  'fontFamily',
  'paragraphSpacing',
])

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

export class FrameworkModel {
  /**
   * `source` must not have been rendered as DTCG yet (paths are read before aliases are marked).
   * `graph`: the source graph with the chosen modes.
   */
  static build(source: IExportSource, graph: IExportGraph): IFrameworkModel {
    const paths = DtcgRenderer.paths(source.tree)
    for (const { id, path } of source.tree.skipped) if (!paths.has(id)) paths.set(id, path)
    const rows: ITokenRow[] = []
    const seen = new Set<string>()
    for (const entry of source.css) {
      if (!entry.name.startsWith('--') || seen.has(entry.tokenId)) continue
      const node = source.graph.nodes.get(entry.tokenId)
      const path = paths.get(entry.tokenId)
      if (!node || !path?.length) continue
      seen.add(entry.tokenId)
      const preset = source.presets.get(entry.tokenId)
      rows.push({
        tokenId: entry.tokenId,
        node,
        path,
        cssName: entry.name,
        value: entry.value,
        modes: FrameworkModel.modeValues(graph, node),
        typographyKind: FrameworkModel.typographyKind(preset),
      })
    }
    rows.sort((a, b) => a.path.join('.').localeCompare(b.path.join('.')))
    return {
      css: StylesheetRenderer.css(graph, source.css),
      rows,
      axes: graph.exportAxes,
      hasModes: ExportGraphQuery.hasModes(graph),
    }
  }

  private static typographyKind(preset: PresetKey | null | undefined): TypographyKind | null {
    return preset && TYPOGRAPHY_KINDS.has(preset) ? (preset as TypographyKind) : null
  }

  private static modeValues(graph: IExportGraph, node: IGraphNode): ITokenRow['modes'] {
    if (!ExportGraphQuery.hasAnyBinding(graph, node.id)) return []
    const base = ExportGraphQuery.resolveIn(graph, node.id, null)
    const values: ITokenRow['modes'] = []
    for (const { axis, modes } of graph.exportAxes) {
      for (const mode of modes) {
        const value = ExportGraphQuery.resolveIn(graph, node.id, mode.id)
        if (value === undefined || same(value, base)) continue
        values.push({ axisKey: axis.key, modeKey: mode.key, value: LiteralFormat.toString(node.type, value) })
      }
    }
    return values
  }
}
