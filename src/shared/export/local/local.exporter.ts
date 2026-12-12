/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPullPayloadV3 } from '@contract/v3'
import type { ExportFormatId, IExportModeAxis, IExportOptions, IExportResult } from '@/types'
import { DtcgRenderer } from '../renderers/dtcg.renderer'
import { FrameworkModel } from '../renderers/framework.model'
import { GeneratedHeader } from '../renderers/generated.header'
import type { ExportOrigin } from '../renderers/interfaces/output'
import { KotlinRenderer } from '../renderers/kotlin.renderer'
import { NativeModel } from '../renderers/native.model'
import { OutputOptions } from '../renderers/output.options'
import { StylesheetRenderer } from '../renderers/stylesheet.renderer'
import { SwiftRenderer } from '../renderers/swift.renderer'
import { TailwindRenderer } from '../renderers/tailwind.renderer'
import { TokenModuleRenderer } from '../renderers/token-module.renderer'
import { ExportGraphQuery } from './export-graph.query'
import { ExportModelBuilder } from './export-model.builder'
import { ExportSourceBuilder } from './export-source.builder'
import type { ILocalExportSettings } from './interfaces/local-export'
import type { IExportModel } from './interfaces/model'
import type { IExportSource, IExportView } from './interfaces/source'

/**
 * Token files made in the plugin from the open Figma file, without UISqueezy: the same output as
 * UISqueezy's export endpoint for the same tokens, in every format of the export screen.
 */
export class LocalExporter {
  private readonly model: IExportModel
  private readonly name: string
  private readonly base: string
  private readonly origin: ExportOrigin

  constructor(payload: IFigmaPullPayloadV3, settings: ILocalExportSettings) {
    this.model = ExportModelBuilder.fromPull(payload)
    this.name = settings.name
    this.base = settings.base ?? 'tokens'
    this.origin = settings.origin ?? 'figma'
  }

  /** Collections with more than one mode, as the export screen lists them. */
  axes(): IExportModeAxis[] {
    return this.source({}).graph.axes.map((axis) => ({
      key: axis.key,
      name: axis.name,
      modes: axis.modes.map((mode) => ({ key: mode.key, name: mode.name, isDefault: mode.isDefault })),
    }))
  }

  /** Variable id → the names the CSS and SCSS exports write for it (Dev Mode uses the same names). */
  names(): Map<string, { css: string; scss: string }> {
    const source = this.source({})
    const scss = new Map(source.scss.map((entry) => [entry.tokenId, entry.name]))
    return new Map(
      source.css.map((entry) => [
        entry.tokenId,
        { css: entry.name, scss: scss.get(entry.tokenId) ?? `$${entry.name.slice(2)}` },
      ]),
    )
  }

  export(options: IExportOptions): IExportResult {
    const view: IExportView = {
      ...(options.collections?.length ? { collections: options.collections } : {}),
      ...(options.aliases === 'resolve' ? { resolveAliases: true } : {}),
    }
    const format = options.format
    const source = this.source(view)
    const graph = ExportGraphQuery.selectModes(source.graph, options.modes)
    const output = { colorFormat: options.colorFormat, prefix: options.prefix }
    const header = (extra: string[] = []) => GeneratedHeader.of(this.name, this.origin, extra)
    const skipped = source.tree.skipped.length

    switch (format) {
      case 'css':
      case 'scss':
      case 'less': {
        const body =
          format === 'css'
            ? StylesheetRenderer.css(graph, source.css)
            : format === 'scss'
              ? StylesheetRenderer.scss(graph, source.scss)
              : StylesheetRenderer.less(graph, source.scss)
        const content = OutputOptions.apply(format, `${header()}\n\n${body.trim()}\n`, output)
        return LocalExporter.result(format, content, 0, ExportGraphQuery.hasModes(graph))
      }
      case 'tailwind': {
        const model = FrameworkModel.build(source, graph)
        const content = TailwindRenderer.render(model, header(), { resetDefaults: options.resetDefaults })
        return LocalExporter.result(format, OutputOptions.apply(format, content, output), 0, model.hasModes)
      }
      case 'ts':
      case 'js': {
        const model = FrameworkModel.build(source, graph)
        const content = OutputOptions.apply(
          format,
          TokenModuleRenderer.render(model, format, header, this.base),
          output,
        )
        const result = LocalExporter.result(format, content, 0, model.hasModes)
        if (format === 'js')
          result.typings = OutputOptions.apply(
            'dts',
            TokenModuleRenderer.render(model, 'dts', header, this.base),
            output,
          )
        return result
      }
      case 'dtcg': {
        const hasModes = ExportGraphQuery.hasModes(source.graph)
        const result = LocalExporter.result(format, DtcgRenderer.document(source.tree, source.graph), skipped, hasModes)
        if (hasModes) {
          const fresh = this.source(view)
          result.resolver = DtcgRenderer.resolver(fresh.tree, fresh.graph, this.base)
        }
        return result
      }
      case 'swift': {
        const model = NativeModel.build(source.tree, graph, this.name)
        const content = SwiftRenderer.render(model, header(SwiftRenderer.HEADER_LINES))
        return LocalExporter.result(format, content, skipped, ExportGraphQuery.hasModes(graph))
      }
      case 'kotlin': {
        const model = NativeModel.build(source.tree, graph, this.name)
        const content = KotlinRenderer.render(model, header(KotlinRenderer.HEADER_LINES), options.packageName)
        return LocalExporter.result(format, content, skipped, ExportGraphQuery.hasModes(graph))
      }
    }
  }

  /** Each picked format, in the export screen's order. */
  bundle(
    options: IExportOptions,
    formats: readonly ExportFormatId[],
    order: readonly ExportFormatId[],
  ): IExportResult[] {
    const picked = new Set(formats)
    return order.filter((format) => picked.has(format)).map((format) => this.export({ ...options, format }))
  }

  /** A new source for each file: the DTCG and native renderers mark aliases on its tree. */
  private source(view: IExportView): IExportSource {
    return ExportSourceBuilder.build(this.model, view)
  }

  private static result(format: ExportFormatId, content: string, warnings: number, hasModes: boolean): IExportResult {
    return { format, content, warnings, hasModes }
  }
}
