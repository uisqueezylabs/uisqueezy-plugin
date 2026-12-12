/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IFigmaPushAck, IFigmaPushManifest } from '@contract'
import { CURRENT } from '@/i18n/i18n'
import type { IApplyOptions } from '../interfaces'
import { COLLECTION_DATA_KEYS } from './applier.constants'
import type { IResolvedCollection } from './applier.types'

/**
 * Resolves manifest collections/modes against the local Figma file and builds ack collection rows.
 */
export class CollectionResolver {
  /**
   * A linked collection counts only when it is in the local list: Figma still returns a collection
   * deleted in the file by id (undo keeps it), and writing there leaves the Variables panel empty.
   */
  static async resolve(
    manifest: IFigmaPushManifest,
    options: IApplyOptions,
    warnings: string[],
  ): Promise<Map<string, IResolvedCollection>> {
    const { api, projectId } = options
    const locals = await api.getLocalCollections()
    const resolved = new Map<string, IResolvedCollection>()

    for (const entry of manifest.collections) {
      let collection: VariableCollection | null =
        (entry.figmaCollectionId ? locals.find((item) => item.id === entry.figmaCollectionId) : undefined) ?? null
      collection ??=
        locals.find(
          (item) =>
            item.getPluginData(COLLECTION_DATA_KEYS.projectId) === projectId &&
            item.getPluginData(COLLECTION_DATA_KEYS.collectionKey) === entry.key,
        ) ?? null

      const created = !collection
      if (!collection) {
        collection = api.createCollection(entry.name)
        locals.push(collection)
      }
      collection.setPluginData(COLLECTION_DATA_KEYS.projectId, projectId)
      collection.setPluginData(COLLECTION_DATA_KEYS.collectionKey, entry.key)

      const modeIds = new Map<string, string>()
      const taken = new Set<string>()
      let limited = false
      const ordered = [...entry.modes].sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
      for (const mode of ordered) {
        const current = collection.modes
        const match =
          (mode.figmaModeId
            ? current.find((item) => item.modeId === mode.figmaModeId && !taken.has(item.modeId))
            : undefined) ?? current.find((item) => item.name === mode.name && !taken.has(item.modeId))

        let modeId = match?.modeId
        if (!modeId && mode.isDefault) {
          modeId = collection.defaultModeId
          if (created) collection.renameMode(modeId, mode.name)
        }
        if (!modeId) {
          try {
            modeId = collection.addMode(mode.name)
          } catch (error) {
            warnings.push(
              CURRENT.t('messages.push.modeFailed', {
                mode: mode.name,
                collection: collection.name,
                error: CollectionResolver.errorText(error),
              }),
            )
            limited = true
            continue
          }
        }
        taken.add(modeId)
        modeIds.set(mode.key, modeId)
      }

      collection.setPluginData(COLLECTION_DATA_KEYS.modesLimited, limited ? '1' : '')
      resolved.set(entry.key, { manifest: entry, collection, modeIds })
    }

    return resolved
  }

  /**
   * Mode map for a variable that lives in another collection than the manifest expects
   * (COLLECTION_MISMATCH): modes match by name, the default by default.
   */
  static modeIdsForForeignCollection(target: IResolvedCollection, collection: VariableCollection): Map<string, string> {
    const map = new Map<string, string>()
    for (const mode of target.manifest.modes) {
      const match = collection.modes.find((item) => item.name === mode.name)
      if (match) map.set(mode.key, match.modeId)
      else if (mode.isDefault) map.set(mode.key, collection.defaultModeId)
    }
    return map
  }

  static toAckCollection(collection: VariableCollection, key?: string): IFigmaPushAck['collections'][number] {
    return {
      ...(key ? { key } : {}),
      id: collection.id,
      name: collection.name,
      defaultModeId: collection.defaultModeId,
      modes: collection.modes.map((mode) => ({ id: mode.modeId, name: mode.name })),
    }
  }

  /** Collection names the v1 sync created for this project ("UISqueezy - Name (1a2b3c4d)"). */
  static isLegacySyncCollection(name: string, projectId: string): boolean {
    const shortId = `(${projectId.slice(0, 8)})`
    return name.startsWith(`UISqueezy/${projectId}/`) || (name.startsWith('UISqueezy - ') && name.includes(shortId))
  }

  private static errorText(error: unknown): string {
    return error instanceof Error ? error.message : String(error)
  }
}
