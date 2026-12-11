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
    const response = await this.ctx.api.requestText(ExportFormats.path(projectId, options))
    return {
      format: options.format,
      content: response.text,
      warnings: Number(response.header(WARNINGS_HEADER)) || 0,
    }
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
