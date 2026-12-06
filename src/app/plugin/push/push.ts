// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * Push v2 from start to end: manifest → write the Figma file → ack
 * (uisqueezy-backend/docs/figma-push-contract.md §1). The ack costs 10 credits when it changes
 * something; without credits the Figma file is still written and the ack waits (pending-ack.ts).
 */

import type { IFigmaPushAck, IFigmaPushAckResult, IFigmaPushManifest } from '../../../contract'
import type { IRequestOptions } from '../api/client'
import { ApiError, NetworkError } from '../api/errors'
import { rejectionText, unsupportedText } from '../messages'
import { applyManifest, type IApplyResult, type IPushConflict, type IPushFailure } from './apply-manifest'
import type { IPushFigmaApi } from './figma-api'
import type { IPendingAckStore } from './pending-ack'
import { KEEP_EVERYTHING, reviewPush, type IPushDecisions, type IPushReview } from './review'

export type RequestFn = <T>(path: string, options?: IRequestOptions) => Promise<T>

/** How push talks to UISqueezy: the plugin session's API client. */
export interface IPushTransport {
  request: RequestFn
}

export const LINK_FIRST_MESSAGE =
  'This file has variables from an earlier UISqueezy sync that are not linked yet. ' +
  'Run Pull from Figma once to link them, then sync again; otherwise a second set of variables would be created.'

/** `recorded`: UISqueezy has the ack. `pending_*`: Figma is written, the ack is sent again later. */
export type AckState = 'recorded' | 'pending_credits' | 'pending_retry'

export interface IAckOutcome {
  state: AckState
  result?: IFigmaPushAckResult
}

/** Plain data for the UI (crosses postMessage). Lists are capped; counts are exact. */
export interface IPushSummary {
  created: number
  updated: number
  unchanged: number
  /** Variables removed from the file because they were deleted in UISqueezy. */
  deleted: number
  codeSyntaxUpdated: number
  conflicts: IPushConflict[]
  conflictCount: number
  failures: IPushFailure[]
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
export function outdatedCount(result: IFigmaPushAckResult | undefined): number {
  return (result?.rejected ?? []).filter(item => item.code === 'OUTDATED_ACK').length
}

export const MAX_SUMMARY_ITEMS = 25

function paths(projectId: string) {
  return { manifest: `/plugin/tokens/${projectId}?schemaVersion=2`, ack: `/plugin/push/${projectId}/ack` }
}

export async function fetchManifest(projectId: string, transport: IPushTransport): Promise<IFigmaPushManifest> {
  const manifest = await transport.request<IFigmaPushManifest>(paths(projectId).manifest)
  if (manifest?.schemaVersion !== 2 || !Array.isArray(manifest.variables)) {
    throw new ApiError(502, 'UISqueezy sent an unexpected token list. Update the plugin and try again.')
  }
  return manifest
}

/**
 * Sends an ack; keeps it for later when the backend cannot take it now (402, 429, offline).
 * A refusal that signing in again cannot fix drops it: the next push writes a fresh ack.
 */
export async function sendAck(
  projectId: string,
  ack: IFigmaPushAck,
  transport: IPushTransport,
  store: IPendingAckStore,
): Promise<IAckOutcome> {
  try {
    const result = await transport.request<IFigmaPushAckResult>(paths(projectId).ack, {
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
    if (error instanceof NetworkError || (error instanceof ApiError && (error.status === 429 || error.status >= 500))) {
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
export async function flushPendingAck(
  projectId: string,
  transport: IPushTransport,
  store: IPendingAckStore,
): Promise<IAckOutcome | null> {
  const ack = await store.load(projectId)
  if (!ack) return null
  try {
    return await sendAck(projectId, ack, transport, store)
  } catch (error) {
    if (error instanceof ApiError) {
      await store.clear(projectId)
      console.warn('[UISqueezy] Dropped a stored push ack:', error.status, error.serverMessage)
      return null
    }
    throw error
  }
}

export function summarizePush(manifest: IFigmaPushManifest, applied: IApplyResult, outcome: IAckOutcome): IPushSummary {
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

export interface IPushContext {
  projectId: string
  transport: IPushTransport
  figmaApi: IPushFigmaApi
  pendingAcks: IPendingAckStore
  onProgress?: (message: string) => void
}

/** A manifest checked against the file, waiting for the user's decisions (or none needed). */
export interface IPreparedPush {
  manifest: IFigmaPushManifest
  review: IPushReview
  goneVariableIds: string[]
}

/**
 * Step 1: manifest and review, nothing written yet. A waiting ack is sent first so the manifest
 * already links what the earlier push created.
 */
export async function preparePush(context: IPushContext): Promise<IPreparedPush> {
  const { projectId, transport, figmaApi, pendingAcks } = context

  await flushPendingAck(projectId, transport, pendingAcks).catch(() => null)

  context.onProgress?.('Fetching tokens...')
  const manifest = await fetchManifest(projectId, transport)
  context.onProgress?.('Checking the Figma file...')
  const { review, goneVariableIds } = await reviewPush(manifest, figmaApi)
  return { manifest, review, goneVariableIds }
}

/**
 * Step 2: write the file with the user's decisions and send the ack. Only ids the review offered
 * are applied, so a decision cannot reach outside this manifest.
 */
export async function completePush(
  context: IPushContext,
  prepared: IPreparedPush,
  decisions: IPushDecisions = KEEP_EVERYTHING,
): Promise<IPushSummary> {
  const { projectId, transport, figmaApi, pendingAcks } = context
  if (prepared.review.needsLinking && !decisions.allowUnlinked) throw new Error(LINK_FIRST_MESSAGE)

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
export async function runPush(context: IPushContext): Promise<{ manifest: IFigmaPushManifest; summary: IPushSummary }> {
  const prepared = await preparePush(context)
  const summary = await completePush(context, prepared)
  return { manifest: prepared.manifest, summary }
}
