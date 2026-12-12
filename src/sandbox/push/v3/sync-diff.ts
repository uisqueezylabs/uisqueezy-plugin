/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type {
  IFigmaPullPayloadV3,
  IFigmaPushManifestV3,
  IPullCollectionV3,
  IPullVariableV3,
  IPushCollectionV3,
  IPushVariableV3,
  PullModeValueV3,
  PushModeValueV3,
} from '@contract/v3'
import type { ISyncDiff } from '@/shared/push'
import { VariableValueCodec } from '../codecs/variable-value.codec'

/**
 * Compares the open file (a pull v3 payload) with its project (the push v3 manifest) without
 * writing anything, for the "N differences" line on Home. Variables are matched by their Figma
 * id, then by the UISqueezy token id stored on them, then by collection and name.
 */
export class SyncDiff {
  static compare(manifest: IFigmaPushManifestV3, payload: IFigmaPullPayloadV3): ISyncDiff {
    const byId = new Map(payload.variables.map((variable) => [variable.id, variable]))
    const byTokenId = new Map(
      payload.variables.flatMap((variable) =>
        variable.uisqueezy?.tokenId ? [[variable.uisqueezy.tokenId, variable] as const] : [],
      ),
    )
    const collections = new Map(
      manifest.collections.map((collection) => [collection.id, SyncDiff.fileCollection(collection, payload)]),
    )

    // First pass: which file variable each project variable is
    const matches = new Map<IPushVariableV3, IPullVariableV3>()
    const tokenOf = new Map<string, string>()
    for (const entry of manifest.variables) {
      const collection = collections.get(entry.collectionId)
      const variable =
        (entry.figmaVariableId ? byId.get(entry.figmaVariableId) : undefined) ??
        byTokenId.get(entry.tokenId) ??
        (collection
          ? payload.variables.find((item) => item.collectionId === collection.id && item.name === entry.name)
          : undefined)
      if (!variable || tokenOf.has(variable.id)) continue
      matches.set(entry, variable)
      tokenOf.set(variable.id, entry.tokenId)
    }

    let changed = 0
    for (const [entry, variable] of matches) {
      const project = manifest.collections.find((collection) => collection.id === entry.collectionId)
      const file = collections.get(entry.collectionId)
      if (!project || !file || SyncDiff.differs(entry, variable, project, file, tokenOf)) changed++
    }

    return {
      projectId: manifest.projectId,
      changed,
      onlyInFigma: payload.variables.length - matches.size,
      onlyInUISqueezy: manifest.variables.length - matches.size,
      figmaCount: payload.variables.length,
      uisqueezyCount: manifest.variables.length,
    }
  }

  private static fileCollection(
    collection: IPushCollectionV3,
    payload: IFigmaPullPayloadV3,
  ): IPullCollectionV3 | undefined {
    return (
      (collection.figmaCollectionId
        ? payload.collections.find((item) => item.id === collection.figmaCollectionId)
        : undefined) ?? payload.collections.find((item) => item.name === collection.name)
    )
  }

  private static differs(
    entry: IPushVariableV3,
    variable: IPullVariableV3,
    project: IPushCollectionV3,
    file: IPullCollectionV3,
    tokenOf: Map<string, string>,
  ): boolean {
    if (variable.resolvedType !== entry.resolvedType) return true
    return project.modes.some((mode, index) => {
      const expected = entry.valuesByMode[mode.id]
      if (!expected) return false
      const modeId = SyncDiff.fileModeId(mode, index, file)
      const current = modeId ? variable.valuesByMode[modeId] : undefined
      return !SyncDiff.sameValue(current, expected, tokenOf)
    })
  }

  /** The file's mode for a project mode: the linked one, the same name, or the default for the default. */
  private static fileModeId(
    mode: IPushCollectionV3['modes'][number],
    index: number,
    file: IPullCollectionV3,
  ): string | undefined {
    if (mode.figmaModeId && file.modes.some((item) => item.id === mode.figmaModeId)) return mode.figmaModeId
    const named = file.modes.find((item) => item.name === mode.name)
    if (named) return named.id
    return index === 0 ? file.defaultModeId : undefined
  }

  private static sameValue(
    current: PullModeValueV3 | undefined,
    expected: PushModeValueV3,
    tokenOf: Map<string, string>,
  ): boolean {
    if (!current) return false
    if ('aliasTokenId' in expected) {
      if (!('alias' in current)) return false
      return current.alias === expected.alias || tokenOf.get(current.alias) === expected.aliasTokenId
    }
    if ('alias' in current) return false
    return VariableValueCodec.sameFigmaValue(current.value as VariableValue, expected.value as VariableValue)
  }
}
