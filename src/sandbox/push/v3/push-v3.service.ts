/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/**
 * Push v3 from start to end for projects on the design tokens model: manifest for this file →
 * review → write the Figma file → ack v3. Pending acks and credits work as in v2.
 */

import { FIGMA_PUSH_V3_SCHEMA_VERSION, type IFigmaPushManifestV3 } from '@contract/v3'
import { ApiError } from '@/api'
import { CURRENT } from '@/i18n/i18n'
import {
  type IAckOutcome,
  type IPushDecisions,
  type IPushSummary,
  KEEP_EVERYTHING,
  MAX_SUMMARY_ITEMS,
  rejectionText,
  unsupportedText,
} from '@/shared'
import type { IPushContext, IPushTransport } from '../interfaces'
import { PushService } from '../push.service'
import { ManifestApplierV3 } from './manifest-applier-v3'
import { PushReviewerV3 } from './push-reviewer-v3'
import type { IApplyResultV3, IPreparedPushV3 } from './push-v3.types'

export class PushServiceV3 {
  static async fetchManifest(
    projectId: string,
    uisqueezyFileId: string,
    transport: IPushTransport,
  ): Promise<IFigmaPushManifestV3> {
    const path = `/plugin/tokens/${projectId}?schemaVersion=${FIGMA_PUSH_V3_SCHEMA_VERSION}&fileId=${encodeURIComponent(uisqueezyFileId)}`
    const manifest = await transport.request<IFigmaPushManifestV3>(path)
    if (manifest?.schemaVersion !== FIGMA_PUSH_V3_SCHEMA_VERSION || !Array.isArray(manifest.variables)) {
      throw new ApiError(502, CURRENT.t('messages.push.unexpected'))
    }
    return manifest
  }

  static async prepare(
    context: IPushContext,
    file: { uisqueezyFileId: string; key: string | null },
  ): Promise<IPreparedPushV3> {
    const { projectId, transport, figmaApi, pendingAcks } = context
    await PushService.flushPendingAck(projectId, transport, pendingAcks).catch(() => null)

    context.onProgress?.(CURRENT.t('messages.push.fetching'), 'fetch')
    const manifest = await PushServiceV3.fetchManifest(projectId, file.uisqueezyFileId, transport)
    context.onProgress?.(CURRENT.t('messages.push.checking'), 'check')
    const { review, goneVariableIds, goneStyleIds } = await PushReviewerV3.review(manifest, figmaApi, context.styleApi)
    return { manifest, review, goneVariableIds, goneStyleIds, fileKey: file.key }
  }

  static async complete(
    context: IPushContext,
    prepared: IPreparedPushV3,
    decisions: IPushDecisions = KEEP_EVERYTHING,
  ): Promise<IPushSummary> {
    const { projectId, transport, figmaApi, pendingAcks } = context
    const offeredConflicts = new Set(prepared.review.conflicts.map((item) => item.tokenId))
    const offeredDeletions = new Set(prepared.review.deletions.map((item) => item.figmaVariableId))
    const styleIds = new Set(prepared.manifest.deletedStylesInUISqueezy.map((item) => item.figmaStyleId))
    const chosen = decisions.deleteVariableIds.filter((id) => offeredDeletions.has(id))

    const applied = await ManifestApplierV3.apply(prepared.manifest, {
      projectId,
      api: figmaApi,
      fileKey: prepared.fileKey,
      overwriteTokenIds: new Set(decisions.overwriteTokenIds.filter((id) => offeredConflicts.has(id))),
      deleteVariableIds: new Set(chosen.filter((id) => !styleIds.has(id))),
      deleteStyleIds: new Set(chosen.filter((id) => styleIds.has(id))),
      goneVariableIds: new Set(prepared.goneVariableIds),
      styles: context.styleApi,
      goneStyleIds: new Set(prepared.goneStyleIds),
      onProgress: context.onProgress,
    })

    context.onProgress?.(CURRENT.t('messages.push.recording'), 'record')
    const outcome = await PushService.sendAck(projectId, applied.ack, transport, pendingAcks)
    return PushServiceV3.summarize(prepared.manifest, applied, outcome)
  }

  static summarize(manifest: IFigmaPushManifestV3, applied: IApplyResultV3, outcome: IAckOutcome): IPushSummary {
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
      unmapped: { tokens: 0, modeValues: 0 },
      deletedInUISqueezy: Math.max(
        0,
        manifest.deletedInUISqueezy.length + manifest.deletedStylesInUISqueezy.length - applied.deleted,
      ),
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
}
