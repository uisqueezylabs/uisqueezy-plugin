/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPullPayloadV3 } from '@contract/v3'
import type { IPullResponse, IPullResponseV3, IPullV3SentItem } from '@/shared'
import { PullReport, PullReportV3, TokenModelRoute } from '@/shared'
import { FileIdentity } from '../../figma'
import { PullService } from '../../pull'
import { HostErrorReporter } from '../errors/host-error.reporter'
import type { HostContext } from '../host.context'
import { uiMessenger } from '../messengers'
import type { ProjectService } from './project.service'
import type { PushCoordinator } from './push.coordinator'

/**
 * Runs pull-from-Figma: pending-ack flush, gate check, upload, and UI/report notify.
 */
export class PullCoordinator {
  /** A pull is processed in one transaction on the server; give it longer than a normal request. */
  private static readonly TIMEOUT_MS = 120_000

  constructor(
    private readonly ctx: HostContext,
    private readonly projects: ProjectService,
    private readonly push: PushCoordinator,
  ) {}

  async run(projectId: string): Promise<void> {
    try {
      await this.push.flushPendingAckFor(projectId)
      const capabilities = await this.projects.assertActionAllowed(projectId, 'pullFromFigma')
      if (TokenModelRoute.syncVersion(capabilities) === 3) {
        await this.runV3(projectId)
        return
      }
      const result = await PullService.pullAndSend(
        projectId,
        (payload) =>
          this.ctx.api.request<IPullResponse | undefined>(`/plugin/pull/${projectId}`, {
            method: 'POST',
            body: payload,
            timeoutMs: PullCoordinator.TIMEOUT_MS,
          }),
        {
          onProgress: (message, stage) => uiMessenger.send({ type: 'progress', message, stage }),
        },
      )
      await this.projects.fetchProjectsAndCapabilities(projectId).catch(() => undefined)
      const report = PullReport.summarize(result.response, result.count)
      uiMessenger.send({ type: 'pull-success', count: result.count, report })
      figma.notify(PullReport.headline(report), { timeout: 2500 })
    } catch (err: unknown) {
      HostErrorReporter.report(await this.projects.explainForbidden(err, projectId, 'pullFromFigma'))
    }
  }

  private async runV3(projectId: string): Promise<void> {
    const result = await PullService.pullAndSendV3(
      (payload) =>
        this.ctx.api.request<IPullResponseV3>(`/plugin/pull/${projectId}`, {
          method: 'POST',
          body: payload,
          timeoutMs: PullCoordinator.TIMEOUT_MS,
        }),
      {
        uisqueezyFileId: FileIdentity.ensure(),
        fileKey: figma.fileKey ?? null,
        fileName: figma.root.name,
        onProgress: (message, stage) => uiMessenger.send({ type: 'progress', message, stage }),
      },
    )
    await this.projects.fetchProjectsAndCapabilities(projectId).catch(() => undefined)
    const response = PullReportV3.toResponse(result.response, PullCoordinator.sentItems(result.payload))
    const report = PullReport.summarize(response, result.count)
    uiMessenger.send({ type: 'pull-success', count: result.count, report })
    figma.notify(PullReport.headline(report), { timeout: 2500 })
  }

  private static sentItems(payload: IFigmaPullPayloadV3): IPullV3SentItem[] {
    return [
      ...payload.variables.map((variable) => ({
        figmaId: variable.id,
        name: variable.name,
        kind: variable.resolvedType,
      })),
      ...(payload.textStyles ?? []).map((style) => ({ figmaId: style.id, name: style.name, kind: 'Text style' })),
      ...(payload.effectStyles ?? []).map((style) => ({ figmaId: style.id, name: style.name, kind: 'Effect style' })),
    ]
  }
}
