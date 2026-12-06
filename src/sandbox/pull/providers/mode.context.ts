/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

/**
 * Pull v2 mode-axis helpers (uisqueezy-backend/docs/figma-pull-contract.md §2): resolve aliases
 * and build per-mode Figma fields for each variable.
 */

import type { FigmaValuesByMode, IFigmaModeValue, IFigmaVariableFields } from '@contract'
import { VariableAliasGuard } from '../guards/variable-alias.guard'
import type { IModeContext, IVariableSource, ValueFormatter, VariableAlias } from '../interfaces'

export class ModeContext {
  static create(source: IVariableSource): IModeContext {
    return { source, collectionsById: new Map(source.collections.map((collection) => [collection.id, collection])) }
  }

  /**
   * Follows an alias chain to a literal, as Figma shows it in `modeId` of `collectionId`: inside the
   * same collection the mode carries over, another collection is read in its default mode.
   * null for remote (library) targets and cycles.
   */
  static async resolveAlias(
    alias: VariableAlias,
    collectionId: string,
    modeId: string,
    context: IModeContext,
    visited: Set<string> = new Set(),
  ): Promise<VariableValue | null> {
    if (visited.has(alias.id)) return null
    visited.add(alias.id)

    const target = await context.source.getVariableById(alias.id)
    if (!target) return null
    const targetCollection = context.collectionsById.get(target.variableCollectionId)
    if (!targetCollection) return null

    const targetMode = target.variableCollectionId === collectionId ? modeId : targetCollection.defaultModeId
    const value = target.valuesByMode[targetMode]
    if (value === undefined || value === null) return null

    return VariableAliasGuard.isAlias(value)
      ? ModeContext.resolveAlias(value, target.variableCollectionId, targetMode, context, visited)
      : value
  }

  /**
   * Figma id, collection id and the value in every mode, in pull v2 form:
   * `{ value }` for a literal, `{ alias, resolvedValue }` for an alias (alias = the direct target).
   * A mode whose value cannot be resolved (remote library, cycle, unsupported value) is left out.
   */
  static async figmaFieldsFor(
    variable: Variable,
    collection: VariableCollection,
    format: ValueFormatter,
    context: IModeContext,
  ): Promise<Required<IFigmaVariableFields>> {
    const valuesByMode: FigmaValuesByMode = {}

    for (const mode of collection.modes) {
      const raw = variable.valuesByMode[mode.modeId]
      if (raw === undefined || raw === null) continue

      if (VariableAliasGuard.isAlias(raw)) {
        const resolved = await ModeContext.resolveAlias(raw, collection.id, mode.modeId, context)
        const resolvedValue = resolved === null || VariableAliasGuard.isAlias(resolved) ? null : format(resolved)
        if (resolvedValue === null) continue
        valuesByMode[mode.modeId] = { alias: raw.id, resolvedValue } satisfies IFigmaModeValue
        continue
      }

      const value = format(raw)
      if (value !== null) valuesByMode[mode.modeId] = { value }
    }

    return { figmaVariableId: variable.id, figmaCollectionId: collection.id, valuesByMode }
  }
}
