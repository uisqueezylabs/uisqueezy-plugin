/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT } from '@/i18n/i18n'
import { ExportFormats } from '@/shared'
import type { ExportFormatId, IExportModeAxis, IExportOptions, IExportResult, LocalExportPurpose } from '@/types'
import { FileIdentity } from '../../figma/file-identity'
import { FigmaPullSourceV3, PullCollectorV3 } from '../../pull'
import { ExportBundleStore } from '../../storage'
import { HostErrorReporter } from '../errors/host-error.reporter'
import type { HostContext } from '../host.context'
import { uiMessenger } from '../messengers'

const WARNINGS_HEADER = 'X-UISqueezy-Export-Warnings'
const HAS_MODES_HEADER = 'X-UISqueezy-Has-Modes'

/** Token files from UISqueezy's export endpoint: the same output as the CLI, MCP and web app. */
export class ExportService {
  constructor(private readonly ctx: HostContext) {}

  async fetchModes(projectId: string): Promise<IExportModeAxis[]> {
    const { axes } = await this.ctx.api.request<{ axes: IExportModeAxis[] }>(
      `/ui/variables/${encodeURIComponent(projectId)}/modes`,
    )
    return axes ?? []
  }

  async export(projectId: string, options: IExportOptions): Promise<IExportResult> {
    const main = await this.ctx.api.requestText(ExportFormats.path(projectId, options))
    const result: IExportResult = {
      format: options.format,
      content: main.text,
      warnings: Number(main.header(WARNINGS_HEADER)) || 0,
      hasModes: main.header(HAS_MODES_HEADER) === 'true',
    }
    if (options.format === 'js') {
      result.typings = (await this.ctx.api.requestText(ExportFormats.path(projectId, options, 'dts'))).text
    }
    if (options.format === 'dtcg' && result.hasModes) {
      result.resolver = (await this.ctx.api.requestText(ExportFormats.path(projectId, options, 'resolver'))).text
    }
    return result
  }

  async handleFetchModes(projectId: string): Promise<void> {
    try {
      this.assertSignedIn()
      const axes = await this.fetchModes(projectId)
      uiMessenger.send({ type: 'export-modes-success', projectId, axes, bundleFormats: ExportBundleStore.read() })
    } catch (err: unknown) {
      uiMessenger.send({ type: 'export-error', projectId, requestId: null, message: HostErrorReporter.message(err) })
    }
  }

  async handleExport(projectId: string, requestId: number, options: IExportOptions): Promise<void> {
    try {
      this.assertSignedIn()
      const result = await this.export(projectId, options)
      uiMessenger.send({ type: 'export-success', projectId, requestId, result })
    } catch (err: unknown) {
      uiMessenger.send({ type: 'export-error', projectId, requestId, message: HostErrorReporter.message(err) })
    }
  }

  /** Each picked format in the web app's order, one request after another so the server is not flooded. */
  async exportBundle(projectId: string, options: IExportOptions, formats: ExportFormatId[]): Promise<IExportResult[]> {
    const picked = new Set(formats)
    const results: IExportResult[] = []
    for (const format of ExportFormats.all) {
      if (picked.has(format.id)) results.push(await this.export(projectId, { ...options, format: format.id }))
    }
    return results
  }

  async handleExportBundle(
    projectId: string,
    requestId: number,
    options: IExportOptions,
    formats: ExportFormatId[],
  ): Promise<void> {
    try {
      this.assertSignedIn()
      if (!formats.length) throw new Error(CURRENT.t('messages.host.pickFormat'))
      ExportBundleStore.write(formats)
      const results = await this.exportBundle(projectId, options, formats)
      uiMessenger.send({ type: 'export-bundle-success', projectId, requestId, results })
    } catch (err: unknown) {
      uiMessenger.send({ type: 'export-bundle-error', projectId, requestId, message: HostErrorReporter.message(err) })
    }
  }

  /**
   * The open file's variables and styles for an export made in the plugin (no UISqueezy project):
   * the UI renders the files, since its renderers sort names the same way as UISqueezy's.
   */
  async handleFetchLocal(requestId: number, purpose: LocalExportPurpose, formats?: ExportFormatId[]): Promise<void> {
    try {
      if (purpose === 'bundle') {
        if (!formats?.length) throw new Error(CURRENT.t('messages.host.pickFormat'))
        ExportBundleStore.write(formats)
      }
      const source = await FigmaPullSourceV3.load()
      const payload = await PullCollectorV3.collect(source, {
        uisqueezyFileId: FileIdentity.read() ?? '',
        fileName: figma.root.name,
      })
      uiMessenger.send({
        type: 'local-export-source',
        requestId,
        purpose,
        payload,
        fileName: figma.root.name,
        bundleFormats: ExportBundleStore.read(),
      })
    } catch (err: unknown) {
      uiMessenger.send({ type: 'local-export-error', requestId, purpose, message: HostErrorReporter.message(err) })
    }
  }

  private assertSignedIn(): void {
    if (!this.ctx.storedConfig?.session) throw new Error(CURRENT.t('messages.host.signInExport'))
  }
}
