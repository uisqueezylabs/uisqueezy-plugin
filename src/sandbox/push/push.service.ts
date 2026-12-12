/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/**
 * Push v2 from start to end: manifest → write the Figma file → ack. The ack costs 10 credits when it changes
 * something; without credits the Figma file is still written and the ack waits (pending-ack.ts).
 */

import {
  FIGMA_PUSH_SCHEMA_VERSION,
  type IFigmaPushAck,
  type IFigmaPushAckResult,
  type IFigmaPushManifest,
} from '@contract'
import { ApiError, NetworkError } from '@/api'
import { CURRENT } from '@/i18n/i18n'
import {
  type IAckOutcome,
  type IPushDecisions,
  type IPushSummary,
  KEEP_EVERYTHING,
  linkFirstMessage,
  MAX_SUMMARY_ITEMS,
  rejectionText,
  unsupportedText,
} from '@/shared'
import { ManifestApplier } from './appliers'
import type {
  IApplyResult,
  IPendingAckStore,
  IPreparedPush,
  IPushContext,
  IPushFigmaApi,
  IPushTransport,
  PendingAck,
} from './interfaces'
import { PushReviewer } from './reviewers/push.reviewer'

/**
 * Orchestrates push: fetch manifest, review, apply, ack, and pending-ack flush.
 */
export class PushService {
  static outdatedCount(result: { rejected?: ReadonlyArray<{ code: string }> } | undefined): number {
    return (result?.rejected ?? []).filter((item) => item.code === 'OUTDATED_ACK').length
  }

  static async fetchManifest(projectId: string, transport: IPushTransport): Promise<IFigmaPushManifest> {
    const manifest = await transport.request<IFigmaPushManifest>(PushService.paths(projectId).manifest)
    if (manifest?.schemaVersion !== FIGMA_PUSH_SCHEMA_VERSION || !Array.isArray(manifest.variables)) {
      throw new ApiError(502, CURRENT.t('messages.push.unexpected'))
    }
    return manifest
  }

  /**
   * Sends an ack; keeps it for later when the backend cannot take it now (402, 429, offline).
   * A refusal that signing in again cannot fix drops it: the next push writes a fresh ack.
   */
  static async sendAck(
    projectId: string,
    ack: PendingAck,
    transport: IPushTransport,
    store: IPendingAckStore,
  ): Promise<IAckOutcome> {
    try {
      const result = await transport.request<NonNullable<IAckOutcome['result']>>(PushService.paths(projectId).ack, {
        method: 'POST',
        body: ack,
        retryOnRateLimit: false,
      })
      await store.clear(projectId)
      return { state: 'recorded', result }
    } catch (error) {
      if (error instanceof ApiError && error.status === 402) {
        await store.save(projectId, ack)
        return { state: 'pending_credits' }
      }
      if (
        error instanceof NetworkError ||
        (error instanceof ApiError && (error.status === 429 || error.status >= 500))
      ) {
        await store.save(projectId, ack)
        return { state: 'pending_retry' }
      }
      if (!(error instanceof ApiError)) await store.save(projectId, ack)
      throw error
    }
  }

  /**
   * Sends a stored ack again, before the next push or pull of the project (the backend then knows
   * the variables the earlier push created). Returns null when nothing was waiting.
   */
  static async flushPendingAck(
    projectId: string,
    transport: IPushTransport,
    store: IPendingAckStore,
  ): Promise<IAckOutcome | null> {
    const ack = await store.load(projectId)
    if (!ack) return null
    try {
      return await PushService.sendAck(projectId, ack, transport, store)
    } catch (error) {
      if (error instanceof ApiError) {
        await store.clear(projectId)
        console.warn('[UISqueezy] Dropped a stored push ack:', error.status, error.serverMessage)
        return null
      }
      throw error
    }
  }

  static summarize(manifest: IFigmaPushManifest, applied: IApplyResult, outcome: IAckOutcome): IPushSummary {
    const result = outcome.result
    return {
      created: applied.created,
      updated: applied.updated,
      unchanged: applied.unchanged,
      deleted: applied.deleted,
      codeSyntaxUpdated: applied.codeSyntaxUpdated,
      conflicts: applied.conflicts.slice(0, MAX_SUMMARY_ITEMS),
      conflictCount: applied.conflicts.length,
      failures: applied.failures.slice(0, MAX_SUMMARY_ITEMS),
      failureCount: applied.failures.length,
      warnings: applied.warnings.slice(0, MAX_SUMMARY_ITEMS),
      unsupported: manifest.unsupported
        .slice(0, MAX_SUMMARY_ITEMS)
        .map((item) => ({ name: item.name, message: unsupportedText(item.reason, item.message) })),
      unsupportedCount: manifest.unsupported.length,
      unmapped: manifest.unmapped ?? { tokens: 0, modeValues: 0 },
      deletedInUISqueezy: Math.max(0, manifest.deletedInUISqueezy.length - applied.deleted),
      ack: outcome.state,
      charged: result?.charged === true,
      stale: result?.stale?.length ?? 0,
      outdated: PushService.outdatedCount(result),
      rejected: (result?.rejected ?? [])
        .filter((item) => item.code !== 'OUTDATED_ACK')
        .slice(0, MAX_SUMMARY_ITEMS)
        .map((item) => ({ code: item.code, message: rejectionText(item.code, item.message) })),
    }
  }

  /**
   * Step 1: manifest and review, nothing written yet. A waiting ack is sent first so the manifest
   * already links what the earlier push created.
   */
  static async prepare(context: IPushContext): Promise<IPreparedPush> {
    const { projectId, transport, figmaApi, pendingAcks } = context

    await PushService.flushPendingAck(projectId, transport, pendingAcks).catch(() => null)

    context.onProgress?.(CURRENT.t('messages.push.fetching'), 'fetch')
    const manifest = await PushService.fetchManifest(projectId, transport)
    context.onProgress?.(CURRENT.t('messages.push.checking'), 'check')
    const { review, goneVariableIds } = await PushReviewer.review(manifest, figmaApi)
    return { manifest, review, goneVariableIds }
  }

  /**
   * Step 2: write the file with the user's decisions and send the ack. Only ids the review offered
   * are applied, so a decision cannot reach outside this manifest.
   */
  static async complete(
    context: IPushContext,
    prepared: IPreparedPush,
    decisions: IPushDecisions = KEEP_EVERYTHING,
  ): Promise<IPushSummary> {
    const { projectId, transport, figmaApi, pendingAcks } = context
    if (prepared.review.needsLinking && !decisions.allowUnlinked) throw new Error(linkFirstMessage())

    const offeredConflicts = new Set(prepared.review.conflicts.map((item) => item.tokenId))
    const offeredDeletions = new Set(prepared.review.deletions.map((item) => item.figmaVariableId))

    const applied = await ManifestApplier.apply(prepared.manifest, {
      projectId,
      api: figmaApi,
      overwriteTokenIds: new Set(decisions.overwriteTokenIds.filter((id) => offeredConflicts.has(id))),
      deleteVariableIds: new Set(decisions.deleteVariableIds.filter((id) => offeredDeletions.has(id))),
      goneVariableIds: new Set(prepared.goneVariableIds),
      onProgress: context.onProgress,
    })

    context.onProgress?.(CURRENT.t('messages.push.recording'), 'record')
    const outcome = await PushService.sendAck(projectId, applied.ack, transport, pendingAcks)
    return PushService.summarize(prepared.manifest, applied, outcome)
  }

  /** Both steps with the defaults: keep Figma's changes, keep deleted variables. */
  static async run(context: IPushContext): Promise<{ manifest: IFigmaPushManifest; summary: IPushSummary }> {
    const prepared = await PushService.prepare(context)
    const summary = await PushService.complete(context, prepared)
    return { manifest: prepared.manifest, summary }
  }

  static paths(projectId: string) {
    return {
      manifest: `/plugin/tokens/${projectId}?schemaVersion=${FIGMA_PUSH_SCHEMA_VERSION}`,
      ack: `/plugin/push/${projectId}/ack`,
    }
  }
}
