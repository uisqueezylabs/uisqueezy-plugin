/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

/**
 * What a push would do that needs the user first, found without writing anything:
 * - conflicts: changed in Figma since the last sync; kept by default, overwritten per token on request
 * - deletions: deleted in UISqueezy, still in the file; kept by default, removed per variable on request
 * - unlinked v1 variables: a pull should link them first
 * (figma-push-contract.md §2.4, §2.5)
 */

import type { IFigmaPushManifest, IPushVariable } from '@contract'
import type { IConflictReviewItem, IDeletionReviewItem, IPushReview } from '@/shared/push'
import { VariableAliasGuard } from '../../pull/guards/variable-alias.guard'
import { ManifestApplier } from '../appliers'
import { VariableValueCodec } from '../codecs/variable-value.codec'
import type { IPushFigmaApi } from '../interfaces'

/**
 * Builds a dry-run review of a push manifest against the current Figma file.
 */
export class PushReviewer {
  static needed(review: IPushReview): boolean {
    return review.conflicts.length > 0 || review.deletions.length > 0 || review.needsLinking
  }

  static async review(
    manifest: IFigmaPushManifest,
    api: IPushFigmaApi,
  ): Promise<{ review: IPushReview; goneVariableIds: string[] }> {
    const conflicts: IConflictReviewItem[] = []
    for (const entry of manifest.variables) {
      if (!entry.figmaVariableId || !entry.figmaBaseline) continue
      const variable = await api.getVariableById(entry.figmaVariableId)
      if (!variable || variable.remote || variable.resolvedType !== entry.resolvedType) continue
      if (!(await ManifestApplier.differsFromBaseline(variable, entry, api))) continue
      conflicts.push({
        tokenId: entry.tokenId,
        name: entry.name,
        module: entry.module,
        figmaValue: await PushReviewer.figmaDefaultValue(variable, entry, api),
        uisqueezyValue: PushReviewer.uisqueezyDefaultValue(entry, manifest),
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
            Object.values(other.valuesByMode).some(
              (value) => VariableAliasGuard.isAlias(value) && value.id === variable.id,
            ),
        ).length,
      })
    }

    return {
      review: {
        projectId: manifest.projectId,
        conflicts,
        deletions,
        needsLinking: await ManifestApplier.needsLinkingFirst(manifest, api),
        variableCount: manifest.variables.length,
      },
      goneVariableIds,
    }
  }

  private static async figmaDefaultValue(
    variable: Variable,
    entry: IPushVariable,
    api: IPushFigmaApi,
  ): Promise<string | null> {
    const collection = await api.getCollectionById(variable.variableCollectionId)
    const raw = collection ? variable.valuesByMode[collection.defaultModeId] : Object.values(variable.valuesByMode)[0]
    if (raw === undefined || raw === null) return null
    if (VariableAliasGuard.isAlias(raw)) {
      const target = await api.getVariableById(raw.id)
      return `→ ${target?.name ?? 'missing variable'}`
    }
    return VariableValueCodec.formatPullValue(raw, entry.pullFormat)
  }

  private static uisqueezyDefaultValue(entry: IPushVariable, manifest: IFigmaPushManifest): string | null {
    const collection = manifest.collections.find((item) => item.key === entry.collectionKey)
    const defaultKey = collection?.modes.find((mode) => mode.isDefault)?.key ?? Object.keys(entry.valuesByMode)[0]
    const value = entry.valuesByMode[defaultKey]
    if (!value) return null
    if (value.aliasTokenId) {
      const target = manifest.variables.find((item) => item.tokenId === value.aliasTokenId)
      if (target) return `→ ${target.name}`
    }
    const native = VariableValueCodec.toFigmaValue(value.value ?? value.resolvedValue, entry.resolvedType)
    return native === null ? null : VariableValueCodec.formatPullValue(native, entry.pullFormat)
  }
}
