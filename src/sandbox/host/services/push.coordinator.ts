/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type IPushDecisions, type IPushSummary, OUTDATED_ACK_MESSAGE, TokenModelRoute } from '@/shared'
import type { ISyncMessage } from '@/types'
import { FileIdentity } from '../../figma'
import {
  FigmaStylesGateway,
  FigmaVariablesGateway,
  figmaPendingAckStore,
  type IPreparedPush,
  type IPreparedPushV3,
  type IPushContext,
  PushReviewer,
  PushService,
  PushServiceV3,
} from '../../push'
import { HostErrorReporter } from '../errors/host-error.reporter'
import type { HostContext } from '../host.context'
import { uiMessenger } from '../messengers'
import type { ProjectService } from './project.service'
import type { TokenService } from './token.service'

/**
 * Coordinates push/sync: prepare, review hold, apply decisions, finish, and pending-ack flush.
 */
export class PushCoordinator {
  /** After this the file or UISqueezy may have moved on; the user syncs again for a fresh review. */
  private static readonly REVIEW_TTL_MS = 10 * 60 * 1000

  constructor(
    private readonly ctx: HostContext,
    private readonly projects: ProjectService,
    private readonly tokens: TokenService,
  ) {}

  cancelReview(): void {
    this.ctx.clearPendingPush()
  }

  async beginSync(msg: ISyncMessage): Promise<void> {
    try {
      this.ctx.clearPendingPush()
      const capabilities = await this.projects.assertActionAllowed(msg.projectId, 'syncToFigma')

      await this.ctx.persistConfig({
        ...(this.ctx.storedConfig || this.ctx.emptyConfig()),
        projectId: msg.projectId,
        projectName: msg.projectName || '',
        activeProjectId: msg.activeProjectId || msg.projectId,
        projects: msg.projects || this.ctx.storedConfig?.projects || [],
      })

      const context: IPushContext = {
        projectId: msg.projectId,
        transport: this.ctx.pushTransport,
        figmaApi: new FigmaVariablesGateway(),
        styleApi: new FigmaStylesGateway(),
        pendingAcks: figmaPendingAckStore,
        onProgress: (message, stage) => uiMessenger.send({ type: 'progress', message, stage }),
      }
      const prepared =
        TokenModelRoute.syncVersion(capabilities) === 3
          ? await PushServiceV3.prepare(context, { uisqueezyFileId: FileIdentity.ensure(), key: figma.fileKey ?? null })
          : await PushService.prepare(context)

      if (PushReviewer.needed(prepared.review)) {
        this.ctx.pendingPush = { context, prepared, request: msg, preparedAt: Date.now() }
        uiMessenger.send({ type: 'push-review', review: prepared.review })
        return
      }

      await this.finishSync(msg, await PushCoordinator.complete(context, prepared), PushCoordinator.isV3(prepared))
    } catch (err: unknown) {
      console.error('[UISqueezy] Sync error:', err)
      HostErrorReporter.report(await this.projects.explainForbidden(err, msg.projectId, 'syncToFigma'))
    }
  }

  async applyReview(projectId: string, decisions?: IPushDecisions): Promise<void> {
    const prepared = this.ctx.pendingPush
    this.ctx.clearPendingPush()
    if (
      !prepared ||
      prepared.context.projectId !== projectId ||
      Date.now() - prepared.preparedAt > PushCoordinator.REVIEW_TTL_MS
    ) {
      uiMessenger.send({
        type: 'error',
        message: 'This review has expired. Sync to Figma again to see the latest changes.',
      })
      return
    }
    try {
      await this.projects.assertActionAllowed(projectId, 'syncToFigma')
      const summary = await PushCoordinator.complete(prepared.context, prepared.prepared, decisions)
      await this.finishSync(prepared.request, summary, PushCoordinator.isV3(prepared.prepared))
    } catch (err: unknown) {
      console.error('[UISqueezy] Sync error:', err)
      HostErrorReporter.report(await this.projects.explainForbidden(err, projectId, 'syncToFigma'))
    }
  }

  /**
   * Sends a push ack that waited for credits or a connection. Best effort: called on start and
   * before a sync or pull of the project.
   */
  async flushPendingAckFor(projectId: string): Promise<void> {
    if (!projectId || !this.ctx.storedConfig?.session) return
    try {
      const outcome = await PushService.flushPendingAck(projectId, this.ctx.pushTransport, figmaPendingAckStore)
      if (PushService.outdatedCount(outcome?.result)) {
        figma.notify(OUTDATED_ACK_MESSAGE, { timeout: 5000 })
      } else if (outcome?.state === 'recorded') {
        figma.notify('An earlier sync is now recorded in UISqueezy', { timeout: 2000 })
      }
    } catch (err) {
      console.warn('[UISqueezy] Stored push ack not sent yet:', HostErrorReporter.message(err))
    }
  }

  /** After a push: refresh the token list, project and capabilities, then tell the UI. */
  private async finishSync(request: ISyncMessage, summary: IPushSummary, designTokens = false): Promise<void> {
    const tokens = designTokens ? null : await this.tokens.fetchAllTokens(request.projectId).catch(() => null)
    const projectName = tokens?.projectName || request.projectName || ''
    await this.ctx.persistConfig({
      ...(this.ctx.storedConfig || this.ctx.emptyConfig()),
      projectId: request.projectId,
      projectName,
      activeProjectId: request.activeProjectId || request.projectId,
      projects: this.ctx.upsertProject(this.ctx.storedConfig?.projects, {
        projectId: request.projectId,
        projectName,
      }),
    })

    await this.projects.fetchProjectsAndCapabilities(request.projectId).catch(() => undefined)
    uiMessenger.send({
      type: 'success',
      count: summary.created + summary.updated + summary.unchanged,
      tokens,
      push: summary,
    })
    figma.notify(PushCoordinator.pushNotice(summary), { timeout: 2500 })
  }

  private static complete(
    context: IPushContext,
    prepared: IPreparedPush | IPreparedPushV3,
    decisions?: IPushDecisions,
  ): Promise<IPushSummary> {
    return PushCoordinator.isV3(prepared)
      ? PushServiceV3.complete(context, prepared, decisions)
      : PushService.complete(context, prepared, decisions)
  }

  private static isV3(prepared: IPreparedPush | IPreparedPushV3): prepared is IPreparedPushV3 {
    return prepared.manifest.schemaVersion === 3
  }

  private static pushNotice(summary: IPushSummary): string {
    const written = summary.created + summary.updated
    if (summary.ack === 'pending_credits')
      return 'Figma updated. UISqueezy records the sync once credits are available.'
    if (summary.ack === 'pending_retry') return 'Figma updated. Recording the sync in UISqueezy will be retried.'
    if (!written) return 'Figma Variables are already up to date'
    return `${written} Figma variable${written === 1 ? '' : 's'} updated`
  }
}
