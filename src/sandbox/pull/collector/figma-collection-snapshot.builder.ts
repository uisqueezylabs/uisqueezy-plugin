/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { VariableAliasGuard } from '../guards/variable-alias.guard'
import type { IFigmaCollectionPayload, IFigmaCollectionVariablePayload, IModeContext } from '../interfaces'
import { ModeContext } from '../providers/mode.context'
import { PullValueCodec } from './pull-value.codec'
import { TokenGroupClassifier } from './token-group.classifier'

/**
 * Builds the `figmaCollections` snapshot section of a pull payload.
 */
export class FigmaCollectionSnapshotBuilder {
  static async build(
    projectId: string,
    collections: VariableCollection[],
    allVariables: Variable[],
    modeContext: IModeContext,
  ): Promise<IFigmaCollectionPayload[]> {
    const snapshots: IFigmaCollectionPayload[] = []

    for (const collection of collections) {
      const modeId = collection.defaultModeId
      const scopedCollectionName = TokenGroupClassifier.stripProjectCollectionPrefix(collection.name, projectId)
      const isUISqueezy = scopedCollectionName !== null
      const variables = allVariables.filter((v) => v.variableCollectionId === collection.id)
      const snapshotVariables: IFigmaCollectionVariablePayload[] = []

      for (const variable of variables) {
        let rawValue = variable.valuesByMode[modeId] as VariableValue
        if (rawValue === undefined || rawValue === null) continue

        const alias = VariableAliasGuard.isAlias(rawValue) ? rawValue : null
        let linkedToken: Record<string, unknown> | null = null

        if (alias) {
          const targetVar = await modeContext.source.getVariableById(alias.id)
          linkedToken = targetVar
            ? {
                figmaVariableId: targetVar.id,
                name: targetVar.name,
                collectionId: targetVar.variableCollectionId,
                resolvedType: targetVar.resolvedType,
              }
            : { figmaVariableId: alias.id }

          const resolved = await ModeContext.resolveAlias(alias, collection.id, modeId, modeContext)
          if (resolved === null) continue
          rawValue = resolved
        }

        const group =
          isUISqueezy && scopedCollectionName
            ? TokenGroupClassifier.collectionToGroup(collection.name, projectId)
            : (TokenGroupClassifier.classifyVariableByScope(variable, collection.name) ?? 'unknown')
        const module = TokenGroupClassifier.tokenGroupToCollectionModule(group)
        if (!module) continue

        const value = PullValueCodec.stringifyCollectionValue(variable, rawValue, module)
        if (value === null) continue

        snapshotVariables.push({
          id: variable.id,
          figmaVariableId: variable.id,
          name: variable.name,
          value,
          module,
          resolvedType: variable.resolvedType,
          scopes: [...variable.scopes],
          modeId,
          alias: alias ? { figmaVariableId: alias.id } : null,
          linkedToken,
          metadata: {
            collectionName: collection.name,
            group,
            isUISqueezyManaged: isUISqueezy,
            sourceName: isUISqueezy ? PullValueCodec.readSourceName(variable) : undefined,
            sourceNumber: isUISqueezy ? PullValueCodec.readSourceNumber(variable) : undefined,
          },
        })
      }

      snapshots.push({
        id: collection.id,
        figmaCollectionId: collection.id,
        name: collection.name,
        defaultModeId: collection.defaultModeId,
        modes: collection.modes.map((mode) => ({ id: mode.modeId, name: mode.name })),
        variables: snapshotVariables,
        metadata: {
          hiddenFromPublishing: collection.hiddenFromPublishing,
          variableCount: variables.length,
        },
      })
    }

    return snapshots
  }
}
