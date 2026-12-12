/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IFigmaPushManifestV3, IPushAckCollectionV3 } from '@contract/v3'
import { CURRENT } from '@/i18n/i18n'
import { COLLECTION_DATA_KEYS } from '../appliers/applier.constants'
import type { IPushFigmaApi } from '../interfaces'
import type { IResolvedCollectionV3 } from './push-v3.types'

export const COLLECTION_ID_DATA_KEY = 'uisqueezy.collectionId'

/**
 * Finds or creates the Figma collection of every manifest collection: by the linked Figma id (only
 * if still in the file), then the one this plugin created for it (plugin data), then by name on a
 * first push, then a new one. Modes by linked id, then name; the default mode first.
 */
export class CollectionResolverV3 {
  static async resolve(
    manifest: IFigmaPushManifestV3,
    projectId: string,
    api: IPushFigmaApi,
    warnings: string[],
  ): Promise<Map<string, IResolvedCollectionV3>> {
    const locals = await api.getLocalCollections()
    const resolved = new Map<string, IResolvedCollectionV3>()
    const claimed = new Set<string>()

    for (const entry of manifest.collections) {
      const free = locals.filter((item) => !claimed.has(item.id))
      let collection: VariableCollection | null =
        (entry.figmaCollectionId ? free.find((item) => item.id === entry.figmaCollectionId) : undefined) ??
        free.find(
          (item) =>
            item.getPluginData(COLLECTION_DATA_KEYS.projectId) === projectId &&
            item.getPluginData(COLLECTION_ID_DATA_KEY) === entry.id,
        ) ??
        (entry.figmaCollectionId ? undefined : free.find((item) => !item.remote && item.name === entry.name)) ??
        null

      const created = !collection
      if (!collection) {
        collection = api.createCollection(entry.name)
        locals.push(collection)
      } else if (collection.name !== entry.name) {
        try {
          collection.name = entry.name
        } catch (error) {
          warnings.push(
            CURRENT.t('messages.push.collectionRenameFailed', {
              from: collection.name,
              to: entry.name,
              error: errorText(error),
            }),
          )
        }
      }
      claimed.add(collection.id)
      collection.setPluginData(COLLECTION_DATA_KEYS.projectId, projectId)
      collection.setPluginData(COLLECTION_ID_DATA_KEY, entry.id)
      if (collection.hiddenFromPublishing !== entry.hiddenFromPublishing) {
        try {
          collection.hiddenFromPublishing = entry.hiddenFromPublishing
        } catch {}
      }

      const modeIds = new Map<string, string>()
      const taken = new Set<string>()
      let limited = false
      entry.modes.forEach((mode, index) => {
        const current = collection.modes
        const match =
          (mode.figmaModeId
            ? current.find((item) => item.modeId === mode.figmaModeId && !taken.has(item.modeId))
            : undefined) ?? current.find((item) => item.name === mode.name && !taken.has(item.modeId))

        let modeId = match?.modeId
        if (!modeId && index === 0 && created) {
          modeId = collection.defaultModeId
          collection.renameMode(modeId, mode.name)
        }
        if (!modeId) {
          try {
            modeId = collection.addMode(mode.name)
          } catch (error) {
            warnings.push(
              CURRENT.t('messages.push.modeFailed', {
                mode: mode.name,
                collection: collection.name,
                error: errorText(error),
              }),
            )
            limited = true
            return
          }
        }
        taken.add(modeId)
        modeIds.set(mode.id, modeId)
      })

      collection.setPluginData(COLLECTION_DATA_KEYS.modesLimited, limited ? '1' : '')
      resolved.set(entry.id, { manifest: entry, collection, modeIds })
    }
    return resolved
  }

  static toAck(resolved: IResolvedCollectionV3): IPushAckCollectionV3 {
    return {
      collectionId: resolved.manifest.id,
      figmaCollectionId: resolved.collection.id,
      ...(resolved.collection.key ? { figmaKey: resolved.collection.key } : {}),
      modes: Object.fromEntries(resolved.modeIds),
    }
  }
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
