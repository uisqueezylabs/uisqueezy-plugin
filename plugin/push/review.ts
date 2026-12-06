// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

/**
 * What a push would do that needs the user first, found without writing anything:
 * - conflicts: changed in Figma since the last sync; kept by default, overwritten per token on request
 * - deletions: deleted in UISqueezy, still in the file; kept by default, removed per variable on request
 * - unlinked v1 variables: a pull should link them first
 * (figma-push-contract.md §2.4, §2.5)
 */

import type { IFigmaPushManifest, IPushVariable } from '@contract'
import { isVariableAlias } from '../pull-v2'
import { differsFromBaseline, needsLinkingFirst } from './apply-manifest'
import type { IPushFigmaApi } from './figma-api'
import { formatPullValue, toFigmaValue } from './values'

export interface IConflictReviewItem {
  tokenId: string
  name: string
  module: string
  /** Default-mode value now in Figma; "→ name" for an alias. */
  figmaValue: string | null
  /** Default-mode value UISqueezy would write. */
  uisqueezyValue: string | null
}

export interface IDeletionReviewItem {
  figmaVariableId: string
  name: string
  collectionName: string
  since: string | null
  /** Variables in the file that alias this one. */
  referencedBy: number
}

/** Plain data for the UI (crosses postMessage). */
export interface IPushReview {
  projectId: string
  conflicts: IConflictReviewItem[]
  deletions: IDeletionReviewItem[]
  needsLinking: boolean
  /** Variables in the manifest, for the summary line. */
  variableCount: number
}

export interface IPushDecisions {
  overwriteTokenIds: string[]
  deleteVariableIds: string[]
  /** Push even though unlinked v1 variables are in the file (a second set is created). */
  allowUnlinked: boolean
}

export const KEEP_EVERYTHING: IPushDecisions = { overwriteTokenIds: [], deleteVariableIds: [], allowUnlinked: false }

export function reviewNeeded(review: IPushReview): boolean {
  return review.conflicts.length > 0 || review.deletions.length > 0 || review.needsLinking
}

async function figmaDefaultValue(variable: Variable, entry: IPushVariable, api: IPushFigmaApi): Promise<string | null> {
  const collection = await api.getCollectionById(variable.variableCollectionId)
  const raw = collection ? variable.valuesByMode[collection.defaultModeId] : Object.values(variable.valuesByMode)[0]
  if (raw === undefined || raw === null) return null
  if (isVariableAlias(raw)) {
    const target = await api.getVariableById(raw.id)
    return `→ ${target?.name ?? 'missing variable'}`
  }
  return formatPullValue(raw, entry.pullFormat)
}

function uisqueezyDefaultValue(entry: IPushVariable, manifest: IFigmaPushManifest): string | null {
  const collection = manifest.collections.find((item) => item.key === entry.collectionKey)
  const defaultKey = collection?.modes.find((mode) => mode.isDefault)?.key ?? Object.keys(entry.valuesByMode)[0]
  const value = entry.valuesByMode[defaultKey]
  if (!value) return null
  if (value.aliasTokenId) {
    const target = manifest.variables.find((item) => item.tokenId === value.aliasTokenId)
    if (target) return `→ ${target.name}`
  }
  const native = toFigmaValue(value.value ?? value.resolvedValue, entry.resolvedType)
  return native === null ? null : formatPullValue(native, entry.pullFormat)
}

export async function reviewPush(
  manifest: IFigmaPushManifest,
  api: IPushFigmaApi,
): Promise<{ review: IPushReview; goneVariableIds: string[] }> {
  const conflicts: IConflictReviewItem[] = []
  for (const entry of manifest.variables) {
    if (!entry.figmaVariableId || !entry.figmaBaseline) continue
    const variable = await api.getVariableById(entry.figmaVariableId)
    if (!variable || variable.remote || variable.resolvedType !== entry.resolvedType) continue
    if (!(await differsFromBaseline(variable, entry, api))) continue
    conflicts.push({
      tokenId: entry.tokenId,
      name: entry.name,
      module: entry.module,
      figmaValue: await figmaDefaultValue(variable, entry, api),
      uisqueezyValue: uisqueezyDefaultValue(entry, manifest),
    })
  }

  const deletions: IDeletionReviewItem[] = []
  const goneVariableIds: string[] = []
  const locals = manifest.deletedInUISqueezy.length ? await api.getLocalVariables() : []
  for (const entry of manifest.deletedInUISqueezy) {
    const variable = await api.getVariableById(entry.figmaVariableId)
    if (!variable || variable.remote) {
      goneVariableIds.push(entry.figmaVariableId)
      continue
    }
    const collection = await api.getCollectionById(variable.variableCollectionId)
    deletions.push({
      figmaVariableId: variable.id,
      name: variable.name,
      collectionName: collection?.name ?? '',
      since: entry.since,
      referencedBy: locals.filter(
        (other) =>
          other.id !== variable.id &&
          Object.values(other.valuesByMode).some((value) => isVariableAlias(value) && value.id === variable.id),
      ).length,
    })
  }

  return {
    review: {
      projectId: manifest.projectId,
      conflicts,
      deletions,
      needsLinking: await needsLinkingFirst(manifest, api),
      variableCount: manifest.variables.length,
    },
    goneVariableIds,
  }
}
