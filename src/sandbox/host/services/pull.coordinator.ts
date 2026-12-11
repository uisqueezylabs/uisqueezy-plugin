/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPullResponse } from '@/shared'
import { PullReport } from '@/shared'
import { PullService } from '../../pull'
import { HostErrorReporter } from '../errors/host-error.reporter'
import type { HostContext } from '../host.context'
import { uiMessenger } from '../messengers'
import { ProjectService } from './project.service'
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
      ProjectService.assertLegacySync(await this.projects.assertActionAllowed(projectId, 'pullFromFigma'))
      const result = await PullService.pullAndSend(
        projectId,
        (payload) =>
          this.ctx.api.request<IPullResponse | undefined>(`/plugin/pull/${projectId}`, {
            method: 'POST',
            body: payload,
            timeoutMs: PullCoordinator.TIMEOUT_MS,
          }),
        {
          onProgress: (message) => uiMessenger.send({ type: 'progress', message }),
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
}
