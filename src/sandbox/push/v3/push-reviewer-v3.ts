/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { FigmaNativeValue, IFigmaPushManifestV3, IPushVariableV3 } from '@contract/v3'
import { CURRENT } from '@/i18n/i18n'
import type { IConflictReviewItem, IDeletionReviewItem, IPushReview } from '@/shared/push'
import { VariableAliasGuard } from '../../pull/guards/variable-alias.guard'
import { VariableValueCodec } from '../codecs/variable-value.codec'
import type { IPushFigmaApi } from '../interfaces'
import type { IPushStyleApi } from '../interfaces/style-api'
import { StyleWriterV3 } from './style-writer-v3'
import { VariableWriterV3 } from './variable-writer-v3'

/** What a push v3 would do that needs the user first, found without writing anything. */
export class PushReviewerV3 {
  static async review(
    manifest: IFigmaPushManifestV3,
    api: IPushFigmaApi,
    styles?: IPushStyleApi,
  ): Promise<{ review: IPushReview; goneVariableIds: string[]; goneStyleIds: string[] }> {
    const locals = await api.getLocalVariables()
    const collections = await api.getLocalCollections()
    const live = new Map(locals.map((variable) => [variable.id, variable]))
    const writer = new VariableWriterV3(api, locals, collections)

    const conflicts: IConflictReviewItem[] = []
    for (const entry of manifest.variables) {
      if (!entry.figmaVariableId || !entry.figmaBaseline) continue
      const variable = live.get(entry.figmaVariableId)
      if (!variable || variable.resolvedType !== entry.resolvedType) continue
      if (!(await writer.differsFromBaseline(variable, entry))) continue
      const collection = collections.find((item) => item.id === variable.variableCollectionId)
      conflicts.push({
        tokenId: entry.tokenId,
        name: entry.name,
        module: entry.resolvedType,
        figmaValue: await PushReviewerV3.figmaValue(variable, collection?.defaultModeId, api),
        uisqueezyValue: PushReviewerV3.uisqueezyValue(entry, manifest),
      })
    }

    const deletions: IDeletionReviewItem[] = []
    const goneVariableIds: string[] = []
    for (const entry of manifest.deletedInUISqueezy) {
      const variable = live.get(entry.figmaVariableId)
      if (!variable) {
        goneVariableIds.push(entry.figmaVariableId)
        continue
      }
      deletions.push({
        figmaVariableId: variable.id,
        name: variable.name,
        collectionName: collections.find((item) => item.id === variable.variableCollectionId)?.name ?? '',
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

    const goneStyleIds: string[] = []
    if (styles) {
      const textStyles = await styles.getLocalTextStyles()
      const effectStyles = await styles.getLocalEffectStyles()
      const firstPush = manifest.file.firstPushToFile
      const styleEntries = [
        ...manifest.textStyles.map((entry) => ({
          entry,
          style: StyleWriterV3.find(textStyles, entry, firstPush),
          module: 'TEXT_STYLE',
        })),
        ...manifest.effectStyles.map((entry) => ({
          entry,
          style: StyleWriterV3.find(effectStyles, entry, firstPush),
          module: 'EFFECT_STYLE',
        })),
      ]
      for (const { entry, style, module } of styleEntries) {
        if (!style || !StyleWriterV3.differsFromBaseline(style, entry.figmaBaseline)) continue
        conflicts.push({ tokenId: entry.styleId, name: entry.name, module, figmaValue: null, uisqueezyValue: null })
      }
      const liveStyles = new Map<string, BaseStyle>([...textStyles, ...effectStyles].map((style) => [style.id, style]))
      for (const entry of manifest.deletedStylesInUISqueezy) {
        const style = liveStyles.get(entry.figmaStyleId)
        if (!style) {
          goneStyleIds.push(entry.figmaStyleId)
          continue
        }
        deletions.push({
          figmaVariableId: style.id,
          name: style.name,
          collectionName:
            entry.type === 'TEXT' ? CURRENT.t('messages.push.textStyles') : CURRENT.t('messages.push.effectStyles'),
          since: entry.since,
          referencedBy: 0,
        })
      }
    }

    return {
      review: {
        projectId: manifest.projectId,
        conflicts,
        deletions,
        needsLinking: false,
        variableCount: manifest.variables.length,
      },
      goneVariableIds,
      goneStyleIds,
    }
  }

  private static async figmaValue(variable: Variable, modeId: string | undefined, api: IPushFigmaApi) {
    const raw = modeId ? variable.valuesByMode[modeId] : Object.values(variable.valuesByMode)[0]
    if (raw === undefined || raw === null) return null
    if (VariableAliasGuard.isAlias(raw)) return `→ ${(await api.getVariableById(raw.id))?.name ?? 'missing variable'}`
    return PushReviewerV3.text(raw as FigmaNativeValue)
  }

  private static uisqueezyValue(entry: IPushVariableV3, manifest: IFigmaPushManifestV3): string | null {
    const defaultMode = manifest.collections.find((item) => item.id === entry.collectionId)?.modes[0]?.id
    const value = (defaultMode ? entry.valuesByMode[defaultMode] : undefined) ?? Object.values(entry.valuesByMode)[0]
    if (!value) return null
    if ('aliasTokenId' in value) {
      const target = manifest.variables.find((item) => item.tokenId === value.aliasTokenId)
      return target ? `→ ${target.name}` : PushReviewerV3.text(value.resolvedValue)
    }
    return PushReviewerV3.text(value.value)
  }

  static text(value: FigmaNativeValue): string {
    if (typeof value === 'object') return VariableValueCodec.rgbaToHex(value)
    return String(value)
  }
}
