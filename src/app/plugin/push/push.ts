// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * Push v2 from start to end: manifest → write the Figma file → ack
 * (uisqueezy-backend/docs/figma-push-contract.md §1). The ack costs 10 credits when it changes
 * something; without credits the Figma file is still written and the ack waits (pending-ack.ts).
 */

import type { FigmaPushAck, FigmaPushAckResult, FigmaPushManifest } from '../../../contract'
import type { RequestOptions } from '../api/client'
import { ApiError, NetworkError } from '../api/errors'
import { rejectionText, unsupportedText } from '../messages'
import { applyManifest, type ApplyResult, type PushConflict, type PushFailure } from './apply-manifest'
import type { PushFigmaApi } from './figma-api'
import type { PendingAckStore } from './pending-ack'
import { KEEP_EVERYTHING, reviewPush, type PushDecisions, type PushReview } from './review'

export type RequestFn = <T>(path: string, options?: RequestOptions) => Promise<T>

/** How push talks to UISqueezy: the plugin session's API client. */
export interface PushTransport {
  request: RequestFn
}

export const LINK_FIRST_MESSAGE =
  'This file has variables from an earlier UISqueezy sync that are not linked yet. ' +
  'Run Pull from Figma once to link them, then sync again; otherwise a second set of variables would be created.'

/** `recorded`: UISqueezy has the ack. `pending_*`: Figma is written, the ack is sent again later. */
export type AckState = 'recorded' | 'pending_credits' | 'pending_retry'

export interface AckOutcome {
  state: AckState
  result?: FigmaPushAckResult
}

/** Plain data for the UI (crosses postMessage). Lists are capped; counts are exact. */
export interface PushSummary {
  created: number
  updated: number
  unchanged: number
  /** Variables removed from the file because they were deleted in UISqueezy. */
  deleted: number
  codeSyntaxUpdated: number
  conflicts: PushConflict[]
  conflictCount: number
  failures: PushFailure[]
  failureCount: number
  warnings: string[]
  unsupported: Array<{ name: string; message: string }>
  unsupportedCount: number
  unmapped: { tokens: number; modeValues: number }
  /** Deleted in UISqueezy and still in the file (the user kept them). */
  deletedInUISqueezy: number
  ack: AckState
  charged: boolean
  /** Tokens changed in UISqueezy after the manifest was made; the next push sends them again. */
  stale: number
  /**
   * Entries refused with OUTDATED_ACK: another device or a pull updated the links after this
   * manifest was made. Nothing is wrong with the file; a new sync records the current state.
   */
  outdated: number
  /** Other refusals, with plugin text for the code. */
  rejected: Array<{ code: string; message: string }>
}

/** Entries of an ack result refused because the links moved on since the manifest. */
export function outdatedCount(result: FigmaPushAckResult | undefined): number {
  return (result?.rejected ?? []).filter(item => item.code === 'OUTDATED_ACK').length
}

export const MAX_SUMMARY_ITEMS = 25

function paths(projectId: string) {
  return { manifest: `/plugin/tokens/${projectId}?schemaVersion=2`, ack: `/plugin/push/${projectId}/ack` }
}

export async function fetchManifest(projectId: string, transport: PushTransport): Promise<FigmaPushManifest> {
  const manifest = await transport.request<FigmaPushManifest>(paths(projectId).manifest)
  if (manifest?.schemaVersion !== 2 || !Array.isArray(manifest.variables)) {
    throw new ApiError(502, 'UISqueezy sent an unexpected token list. Update the plugin and try again.')
  }
  return manifest
}

/** Sends an ack; keeps it for later when the backend cannot take it now. */
export async function sendAck(
  projectId: string,
  ack: FigmaPushAck,
  transport: PushTransport,
  store: PendingAckStore,
): Promise<AckOutcome> {
  try {
    const result = await transport.request<FigmaPushAckResult>(paths(projectId).ack, {
      method: 'POST',
      body: ack,
      // A 429 is retried later from storage rather than holding the user here.
      retryOnRateLimit: false,
    })
    await store.clear(projectId)
    return { state: 'recorded', result }
  } catch (error) {
    if (error instanceof ApiError && error.status === 402) {
      await store.save(projectId, ack)
      return { state: 'pending_credits' }
    }
    if (error instanceof NetworkError || (error instanceof ApiError && (error.status === 429 || error.status >= 500))) {
      await store.save(projectId, ack)
      return { state: 'pending_retry' }
    }
    // Session gone, 403, 422 …: the ack cannot be sent as is. Keep it only if signing in again may help.
    if (!(error instanceof ApiError)) await store.save(projectId, ack)
    throw error
  }
}

/**
 * Sends a stored ack again, before the next push or pull of the project (the backend then knows
 * the variables the earlier push created). Returns null when nothing was waiting.
 */
export async function flushPendingAck(
  projectId: string,
  transport: PushTransport,
  store: PendingAckStore,
): Promise<AckOutcome | null> {
  const ack = await store.load(projectId)
  if (!ack) return null
  try {
    return await sendAck(projectId, ack, transport, store)
  } catch (error) {
    // Refused for good (role changed, invalid after a backend change): drop it, the next push
    // writes a fresh one.
    if (error instanceof ApiError) {
      await store.clear(projectId)
      console.warn('[UISqueezy] Dropped a stored push ack:', error.status, error.serverMessage)
      return null
    }
    throw error
  }
}

export function summarizePush(manifest: FigmaPushManifest, applied: ApplyResult, outcome: AckOutcome): PushSummary {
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
      .map(item => ({ name: item.name, message: unsupportedText(item.reason, item.message) })),
    unsupportedCount: manifest.unsupported.length,
    unmapped: manifest.unmapped ?? { tokens: 0, modeValues: 0 },
    deletedInUISqueezy: Math.max(0, manifest.deletedInUISqueezy.length - applied.deleted),
    ack: outcome.state,
    charged: result?.charged === true,
    stale: result?.stale?.length ?? 0,
    outdated: outdatedCount(result),
    rejected: (result?.rejected ?? [])
      .filter(item => item.code !== 'OUTDATED_ACK')
      .slice(0, MAX_SUMMARY_ITEMS)
      .map(item => ({ code: item.code, message: rejectionText(item.code, item.message) })),
  }
}

export interface PushContext {
  projectId: string
  transport: PushTransport
  figmaApi: PushFigmaApi
  pendingAcks: PendingAckStore
  onProgress?: (message: string) => void
}

/** A manifest checked against the file, waiting for the user's decisions (or none needed). */
export interface PreparedPush {
  manifest: FigmaPushManifest
  review: PushReview
  goneVariableIds: string[]
}

/** Step 1: manifest and review, nothing written yet. */
export async function preparePush(context: PushContext): Promise<PreparedPush> {
  const { projectId, transport, figmaApi, pendingAcks } = context

  // An earlier ack first: the manifest then already links what that push created.
  await flushPendingAck(projectId, transport, pendingAcks).catch(() => null)

  context.onProgress?.('Fetching tokens...')
  const manifest = await fetchManifest(projectId, transport)
  context.onProgress?.('Checking the Figma file...')
  const { review, goneVariableIds } = await reviewPush(manifest, figmaApi)
  return { manifest, review, goneVariableIds }
}

/** Step 2: write the file with the user's decisions and send the ack. */
export async function completePush(
  context: PushContext,
  prepared: PreparedPush,
  decisions: PushDecisions = KEEP_EVERYTHING,
): Promise<PushSummary> {
  const { projectId, transport, figmaApi, pendingAcks } = context
  if (prepared.review.needsLinking && !decisions.allowUnlinked) throw new Error(LINK_FIRST_MESSAGE)

  // Only ids the review offered: a decision cannot reach outside this manifest.
  const offeredConflicts = new Set(prepared.review.conflicts.map(item => item.tokenId))
  const offeredDeletions = new Set(prepared.review.deletions.map(item => item.figmaVariableId))

  const applied = await applyManifest(prepared.manifest, {
    projectId,
    api: figmaApi,
    overwriteTokenIds: new Set(decisions.overwriteTokenIds.filter(id => offeredConflicts.has(id))),
    deleteVariableIds: new Set(decisions.deleteVariableIds.filter(id => offeredDeletions.has(id))),
    goneVariableIds: new Set(prepared.goneVariableIds),
    onProgress: context.onProgress,
  })

  context.onProgress?.('Recording the sync in UISqueezy...')
  const outcome = await sendAck(projectId, applied.ack, transport, pendingAcks)
  return summarizePush(prepared.manifest, applied, outcome)
}

/** Both steps with the defaults: keep Figma's changes, keep deleted variables. */
export async function runPush(context: PushContext): Promise<{ manifest: FigmaPushManifest; summary: PushSummary }> {
  const prepared = await preparePush(context)
  const summary = await completePush(context, prepared)
  return { manifest: prepared.manifest, summary }
}
