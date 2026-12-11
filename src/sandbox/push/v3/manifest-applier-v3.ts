/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

/**
 * Push v3, step 2: writes a manifest v3 into the Figma file and builds the ack v3.
 *
 * - Collections and modes: CollectionResolverV3.
 * - Variables in `order` (alias targets first); an alias to a variable created in this push uses
 *   that variable. A variable Figma changed since the last sync (`figmaBaseline`) is skipped as
 *   `skipped_conflict` unless the user chose to overwrite it.
 * - Deleted in UISqueezy: removed only on the user's request; already gone ones are acked deleted.
 * - Styles (textStyles / effectStyles) are not written yet; the ack leaves their links alone.
 */

import { FIGMA_PUSH_V3_SCHEMA_VERSION, type IFigmaPushManifestV3, type PushAckStatusV3 } from '@contract/v3'
import { CollectionResolverV3 } from './collection-resolver-v3'
import type { IApplyOptionsV3, IApplyResultV3, IResolvedCollectionV3 } from './push-v3.types'
import { VariableWriterV3 } from './variable-writer-v3'

export class ManifestApplierV3 {
  static async apply(manifest: IFigmaPushManifestV3, options: IApplyOptionsV3): Promise<IApplyResultV3> {
    const { api, projectId } = options
    const overwrite = options.overwriteTokenIds ?? new Set<string>()
    const warnings: string[] = []
    const result: IApplyResultV3 = {
      ack: {
        schemaVersion: FIGMA_PUSH_V3_SCHEMA_VERSION,
        file: { uisqueezyFileId: manifest.file.uisqueezyFileId, key: options.fileKey },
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

    options.onProgress?.('Preparing Figma collections...')
    const collections = await CollectionResolverV3.resolve(manifest, projectId, api, warnings)
    const locals = await api.getLocalVariables()
    const writer = new VariableWriterV3(
      api,
      locals,
      [...collections.values()].map((item) => item.collection),
    )
    const written = new Map<string, Variable>()
    const used = new Map<string, IResolvedCollectionV3>()

    const variables = [...manifest.variables].sort((a, b) => a.order - b.order)
    options.onProgress?.(`Writing ${variables.length} variables...`)

    for (const entry of variables) {
      const fail = (error: string) => {
        result.failures.push({ tokenId: entry.tokenId, name: entry.name, error })
        result.ack.results.push({ status: 'failed', tokenId: entry.tokenId, manifestHash: entry.manifestHash, error })
      }
      const target = collections.get(entry.collectionId)
      if (!target) {
        fail(`Unknown collection "${entry.collectionId}" in the manifest`)
        continue
      }

      try {
        let variable = writer.find(entry, target, manifest.file.firstPushToFile)
        const created = !variable
        if (!variable) {
          variable = api.createVariable(entry.name, target.collection, entry.resolvedType)
          locals.push(variable)
        }
        if (variable.resolvedType !== entry.resolvedType) {
          fail(
            `"${variable.name}" is a ${variable.resolvedType} variable in Figma, UISqueezy sends ${entry.resolvedType}`,
          )
          continue
        }
        if (variable.variableCollectionId !== target.collection.id) {
          fail(`"${variable.name}" is in another collection in Figma than "${target.manifest.name}"`)
          continue
        }
        written.set(entry.tokenId, variable)

        if (!created && !overwrite.has(entry.tokenId) && (await writer.differsFromBaseline(variable, entry))) {
          result.conflicts.push({ tokenId: entry.tokenId, name: entry.name, module: entry.resolvedType })
          result.ack.results.push({
            status: 'skipped_conflict',
            tokenId: entry.tokenId,
            manifestHash: entry.manifestHash,
            figmaVariableId: variable.id,
          })
          continue
        }

        const desired = await writer.desired(entry, target.modeIds, written)
        if (!desired.length) {
          fail('No value could be written for any mode')
          continue
        }
        let changed = created
        for (const value of desired) {
          if (VariableWriterV3.isSame(variable, value)) continue
          writer.write(variable, value)
          changed = true
        }
        const fields = VariableWriterV3.writeFields(variable, entry, projectId)
        warnings.push(...fields.warnings)
        if (fields.codeSyntax && !changed) result.codeSyntaxUpdated++

        const values = await writer.written(
          variable,
          desired.map((value) => value.modeId),
        )
        if (!Object.keys(values).length) {
          fail('The written values could not be read back')
          continue
        }

        const status: PushAckStatusV3 = created ? 'created' : changed ? 'updated' : 'unchanged'
        if (status === 'created') result.created++
        else if (status === 'updated') result.updated++
        else result.unchanged++
        used.set(target.manifest.id, target)
        result.ack.results.push({
          status,
          tokenId: entry.tokenId,
          manifestHash: entry.manifestHash,
          figmaVariableId: variable.id,
          ...(variable.key ? { figmaKey: variable.key } : {}),
          valuesByMode: values,
        })
      } catch (error) {
        fail(error instanceof Error ? error.message : String(error))
      }
    }

    await ManifestApplierV3.applyDeletions(manifest, options, result)
    result.ack.collections = [...collections.values()]
      .filter((item) => used.has(item.manifest.id) || item.manifest.figmaCollectionId !== item.collection.id)
      .filter((item) => item.modeIds.size > 0)
      .map((item) => CollectionResolverV3.toAck(item))
    return result
  }

  private static async applyDeletions(
    manifest: IFigmaPushManifestV3,
    options: IApplyOptionsV3,
    result: IApplyResultV3,
  ): Promise<void> {
    const remove = options.deleteVariableIds ?? new Set<string>()
    const gone = options.goneVariableIds ?? new Set<string>()
    for (const entry of manifest.deletedInUISqueezy) {
      const id = entry.figmaVariableId
      if (!gone.has(id) && !remove.has(id)) continue
      try {
        if (!gone.has(id)) {
          const variable = await options.api.getVariableById(id)
          if (variable && !variable.remote) variable.remove()
        }
        result.deleted++
        result.ack.results.push({ status: 'deleted', tokenId: entry.tokenId, figmaVariableId: id })
      } catch (error) {
        result.warnings.push(
          `A variable deleted in UISqueezy could not be removed from Figma (${error instanceof Error ? error.message : String(error)}).`,
        )
      }
    }
  }
}
