/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

/**
 * Push v2, step 2: writes a manifest into the Figma file and builds the ack that tells UISqueezy
 * what was written.
 *
 * - Collections: by figmaCollectionId, else the collection this plugin created for the same
 *   manifest key (pluginData), else a new one. Modes by id, then by name; missing modes are added.
 * - Variables in `order` (alias targets first): by figmaVariableId, else the variable this plugin
 *   created for the token (pluginData, e.g. after an ack that never arrived), else by name in the
 *   target collection, else a new variable.
 * - A variable whose Figma value moved away from `figmaBaseline` since the last sync is skipped
 *   (`skipped_conflict`) unless the user chose to overwrite it.
 * - `codeSyntax.WEB` is written as is whenever it differs; that alone is not a value change.
 * - Variables deleted in UISqueezy are removed only when the user chose so (`deleteVariableIds`);
 *   ones already gone from the file are reported as deleted so the backend drops the link.
 */

import {
  FIGMA_PUSH_SCHEMA_VERSION,
  type FigmaValuesByMode,
  type IFigmaPushManifest,
  type IPushAckEntry,
} from '@contract'
import { CURRENT } from '@/i18n/i18n'
import type { IApplyOptions, IApplyResult, IPushFigmaApi } from '../interfaces'
import { CollectionResolver } from './collection.resolver'
import { PushVariableWriter } from './push-variable.writer'

/**
 * Writes a push manifest into Figma and builds the ack.
 */
export class ManifestApplier {
  static differsFromBaseline = PushVariableWriter.differsFromBaseline
  static isLegacySyncCollection = CollectionResolver.isLegacySyncCollection

  /**
   * The ack carries the manifest's `generatedAt`, so UISqueezy can refuse it (OUTDATED_ACK) when a
   * newer push or pull changed the links since, for example an ack stored on another device.
   */
  static async apply(manifest: IFigmaPushManifest, options: IApplyOptions): Promise<IApplyResult> {
    const { api, projectId } = options
    const overwrite = options.overwriteTokenIds ?? new Set<string>()
    const warnings: string[] = []
    const result: IApplyResult = {
      ack: {
        schemaVersion: FIGMA_PUSH_SCHEMA_VERSION,
        manifestGeneratedAt: manifest.generatedAt,
        collections: [],
        results: [],
      },
      created: 0,
      updated: 0,
      unchanged: 0,
      deleted: 0,
      codeSyntaxUpdated: 0,
      conflicts: [],
      failures: [],
      warnings,
    }

    options.onProgress?.(CURRENT.t('messages.push.preparingCollections'), 'write')
    const collections = await CollectionResolver.resolve(manifest, options, warnings)
    const locals = await api.getLocalVariables()
    const written = new Map<string, Variable>()
    const usedCollections = new Map<string, { collection: VariableCollection; key?: string }>()

    const variables = [...manifest.variables].sort((a, b) => a.order - b.order)
    options.onProgress?.(CURRENT.tn('messages.push.writingVariables', variables.length), 'write')

    for (const entry of variables) {
      const fail = (error: string) => {
        result.failures.push({ tokenId: entry.tokenId, name: entry.name, error })
        result.ack.results.push({ status: 'failed', tokenId: entry.tokenId, error })
      }

      const target = collections.get(entry.collectionKey)
      if (!target) {
        fail(CURRENT.t('messages.push.unknownCollection', { collection: entry.collectionKey }))
        continue
      }

      try {
        let variable = PushVariableWriter.find(entry, target, locals)
        const created = !variable
        if (!variable) {
          variable = api.createVariable(entry.name, target.collection, entry.resolvedType)
          locals.push(variable)
        }
        if (variable.resolvedType !== entry.resolvedType) {
          fail(
            CURRENT.t('messages.push.typeMismatch', {
              name: variable.name,
              figmaType: variable.resolvedType,
              type: entry.resolvedType,
            }),
          )
          continue
        }
        written.set(entry.tokenId, variable)

        if (
          !created &&
          !overwrite.has(entry.tokenId) &&
          (await PushVariableWriter.differsFromBaseline(variable, entry, api))
        ) {
          result.conflicts.push({ tokenId: entry.tokenId, name: entry.name, module: entry.module })
          result.ack.results.push({ status: 'skipped_conflict', tokenId: entry.tokenId })
          continue
        }

        const inTarget = variable.variableCollectionId === target.collection.id
        const owner = inTarget ? target.collection : await api.getCollectionById(variable.variableCollectionId)
        if (!owner) {
          fail(CURRENT.t('messages.push.collectionMissing', { name: variable.name }))
          continue
        }
        const modeIds = inTarget ? target.modeIds : CollectionResolver.modeIdsForForeignCollection(target, owner)

        const desired = await PushVariableWriter.desiredValues(entry, modeIds, written, locals, api)
        if (!desired.length) {
          fail(CURRENT.t('messages.push.noValue'))
          continue
        }

        let changed = created
        const writtenValues: FigmaValuesByMode = {}
        for (const value of desired) {
          let resolved: VariableValue | null = value.kind === 'alias' ? value.resolved : value.value
          if (!PushVariableWriter.isSame(variable, value)) {
            resolved = PushVariableWriter.writeValue(variable, value, api)
            changed = true
          }
          const modeValue = await PushVariableWriter.currentModeValue(variable, value.modeId, entry, api, resolved)
          if (modeValue) writtenValues[value.modeId] = modeValue
        }

        if (variable.name !== entry.name) {
          try {
            variable.name = entry.name
          } catch (error) {
            warnings.push(
              CURRENT.t('messages.push.renameFailed', {
                from: variable.name,
                to: entry.name,
                error: ManifestApplier.errorText(error),
              }),
            )
          }
        }

        const web = entry.codeSyntax?.WEB
        if (web && variable.codeSyntax?.WEB !== web) {
          variable.setVariableCodeSyntax('WEB', web)
          if (!changed) result.codeSyntaxUpdated++
        }
        if (entry.scopes && !PushVariableWriter.sameScopes(variable.scopes, entry.scopes)) {
          try {
            variable.scopes = [...entry.scopes]
          } catch (error) {
            warnings.push(
              CURRENT.t('messages.push.scopesFailed', { name: entry.name, error: ManifestApplier.errorText(error) }),
            )
          }
        }
        PushVariableWriter.writePluginData(variable, entry, projectId)

        if (!Object.keys(writtenValues).length) {
          fail(CURRENT.t('messages.push.readBack'))
          continue
        }

        const status: IPushAckEntry['status'] = created ? 'created' : changed ? 'updated' : 'unchanged'
        if (status === 'created') result.created++
        else if (status === 'updated') result.updated++
        else result.unchanged++

        usedCollections.set(owner.id, { collection: owner, key: inTarget ? target.manifest.key : undefined })
        result.ack.results.push({
          status,
          tokenId: entry.tokenId,
          manifestHash: entry.manifestHash,
          figmaVariableId: variable.id,
          figmaCollectionId: owner.id,
          valuesByMode: writtenValues,
        })
      } catch (error) {
        fail(ManifestApplier.errorText(error))
      }
    }

    await ManifestApplier.applyDeletions(manifest, options, result)

    result.ack.collections = [...usedCollections.values()].map(({ collection, key }) =>
      CollectionResolver.toAckCollection(collection, key),
    )
    return result
  }

  /**
   * A file synced by the v1 plugin has UISqueezy variables that the backend has never linked. Pushing
   * v2 there would create a second set next to them; one pull links them first.
   */
  static async needsLinkingFirst(manifest: IFigmaPushManifest, api: IPushFigmaApi): Promise<boolean> {
    const linked =
      manifest.variables.some((variable) => variable.figmaVariableId) ||
      manifest.collections.some((collection) => collection.figmaCollectionId)
    if (linked) return false
    const collections = await api.getLocalCollections()
    return collections.some((collection) =>
      CollectionResolver.isLegacySyncCollection(collection.name, manifest.projectId),
    )
  }

  /** After the writes, so nothing written above still points at a removed variable. */
  private static async applyDeletions(
    manifest: IFigmaPushManifest,
    options: IApplyOptions,
    result: IApplyResult,
  ): Promise<void> {
    const remove = options.deleteVariableIds ?? new Set<string>()
    const gone = options.goneVariableIds ?? new Set<string>()

    for (const entry of manifest.deletedInUISqueezy) {
      const id = entry.figmaVariableId
      if (gone.has(id)) {
        result.deleted++
        result.ack.results.push({ status: 'deleted', figmaVariableId: id })
        continue
      }
      if (!remove.has(id)) continue

      try {
        const variable = await options.api.getVariableById(id)
        if (variable && !variable.remote) variable.remove()
        result.deleted++
        result.ack.results.push({ status: 'deleted', figmaVariableId: id })
      } catch (error) {
        result.warnings.push(
          CURRENT.t('messages.push.deleteVariableFailed', { error: ManifestApplier.errorText(error) }),
        )
      }
    }
  }

  private static errorText(error: unknown): string {
    return error instanceof Error ? error.message : String(error)
  }
}
