/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ExportFormats } from '@/shared'
import type { IExportModeAxis, IExportOptions, IExportResult } from '@/types'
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
      uiMessenger.send({ type: 'export-modes-success', projectId, axes: await this.fetchModes(projectId) })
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

  private assertSignedIn(): void {
    if (!this.ctx.storedConfig?.session) throw new Error('Please sign in to UISqueezy to export your tokens.')
  }
}
