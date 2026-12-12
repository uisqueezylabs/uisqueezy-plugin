/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { FigmaNativeValue, ICodeSyntax, IPushVariableV3, PullModeValueV3, ResolvedType } from '@contract/v3'
import { CURRENT } from '@/i18n/i18n'
import { PLUGIN_DATA_KEYS } from '../../figma'
import { VariableAliasGuard } from '../../pull/guards/variable-alias.guard'
import { PullVariableMapper } from '../../pull/v3/pull-variable.mapper'
import { COLLECTION_DATA_KEYS } from '../appliers/applier.constants'
import { PushVariableWriter } from '../appliers/push-variable.writer'
import { VariableValueCodec } from '../codecs/variable-value.codec'
import type { IPushFigmaApi } from '../interfaces'
import type { IResolvedCollectionV3 } from './push-v3.types'

export type DesiredValueV3 =
  | { modeId: string; kind: 'literal'; value: VariableValue }
  | { modeId: string; kind: 'alias'; target: Variable; resolved: VariableValue | null }

const PLATFORMS: ReadonlyArray<keyof ICodeSyntax> = ['WEB', 'ANDROID', 'iOS']

/** Finds, compares and writes one manifest v3 variable in Figma. Values are Figma-native already. */
export class VariableWriterV3 {
  constructor(
    private readonly api: IPushFigmaApi,
    private readonly locals: Variable[],
    collections: VariableCollection[],
  ) {
    this.mapper = new PullVariableMapper({
      collections,
      variables: locals,
      textStyles: [],
      effectStyles: [],
      getVariableById: (id) => api.getVariableById(id),
    })
  }

  private readonly mapper: PullVariableMapper

  find(entry: IPushVariableV3, target: IResolvedCollectionV3, firstPush: boolean): Variable | null {
    if (entry.figmaVariableId) {
      const byId = this.locals.find((item) => item.id === entry.figmaVariableId)
      if (byId) return byId
    }
    const inTarget = this.locals.filter((item) => item.variableCollectionId === target.collection.id)
    const owned = inTarget.find((item) => item.getPluginData(PLUGIN_DATA_KEYS.tokenId) === entry.tokenId)
    if (owned) return owned
    if (entry.figmaVariableId && !firstPush) return null
    return (
      inTarget.find((item) => {
        if (item.name !== entry.name) return false
        const owner = item.getPluginData(PLUGIN_DATA_KEYS.tokenId)
        return !owner || owner === entry.tokenId
      }) ?? null
    )
  }

  /** Figma changed the variable since the last sync: a baseline mode no longer matches. */
  async differsFromBaseline(variable: Variable, entry: IPushVariableV3): Promise<boolean> {
    const baseline = entry.figmaBaseline?.valuesByMode
    if (!baseline) return false
    for (const [modeId, expected] of Object.entries(baseline)) {
      if (!(modeId in variable.valuesByMode)) continue
      const current = await this.mapper.modeValueOf(
        variable.valuesByMode[modeId],
        variable.variableCollectionId,
        modeId,
      )
      if (!VariableWriterV3.sameModeValue(current, expected)) return true
    }
    return false
  }

  async desired(entry: IPushVariableV3, modeIds: Map<string, string>, written: Map<string, Variable>) {
    const desired: DesiredValueV3[] = []
    for (const [modeKey, modeValue] of Object.entries(entry.valuesByMode)) {
      const modeId = modeIds.get(modeKey)
      if (!modeId) continue
      if ('aliasTokenId' in modeValue) {
        const resolved = VariableWriterV3.toFigma(modeValue.resolvedValue, entry.resolvedType)
        const target =
          written.get(modeValue.aliasTokenId) ??
          (modeValue.alias ? await PushVariableWriter.findLive(modeValue.alias, this.locals, this.api) : null)
        if (target && target.resolvedType === entry.resolvedType) {
          desired.push({ modeId, kind: 'alias', target, resolved })
        } else if (resolved !== null) {
          desired.push({ modeId, kind: 'literal', value: resolved })
        }
        continue
      }
      const value = VariableWriterV3.toFigma(modeValue.value, entry.resolvedType)
      if (value !== null) desired.push({ modeId, kind: 'literal', value })
    }
    return desired
  }

  write(variable: Variable, desired: DesiredValueV3): void {
    if (desired.kind === 'alias') {
      try {
        variable.setValueForMode(desired.modeId, this.api.createAlias(desired.target))
        return
      } catch {
        if (desired.resolved === null)
          throw new Error(CURRENT.t('messages.push.linkFailed', { name: desired.target.name }))
        variable.setValueForMode(desired.modeId, desired.resolved)
        return
      }
    }
    variable.setValueForMode(desired.modeId, desired.value)
  }

  static isSame(variable: Variable, desired: DesiredValueV3): boolean {
    const current = variable.valuesByMode[desired.modeId]
    if (desired.kind === 'alias') return VariableAliasGuard.isAlias(current) && current.id === desired.target.id
    return !VariableAliasGuard.isAlias(current) && VariableValueCodec.sameFigmaValue(current, desired.value)
  }

  /** What the file now holds for these modes, in pull v3 form (for the ack). */
  async written(variable: Variable, modeIds: readonly string[]): Promise<Record<string, PullModeValueV3>> {
    const values: Record<string, PullModeValueV3> = {}
    for (const modeId of modeIds) {
      const value = await this.mapper.modeValueOf(variable.valuesByMode[modeId], variable.variableCollectionId, modeId)
      if (value) values[modeId] = value
    }
    return values
  }

  /** Name, scopes, code syntax, description, publishing and the link; returns warnings. */
  static writeFields(
    variable: Variable,
    entry: IPushVariableV3,
    projectId: string,
  ): { codeSyntax: boolean; warnings: string[] } {
    const warnings: string[] = []
    if (variable.name !== entry.name) {
      try {
        variable.name = entry.name
      } catch (error) {
        warnings.push(
          CURRENT.t('messages.push.renameFailed', { from: variable.name, to: entry.name, error: errorText(error) }),
        )
      }
    }
    if (!PushVariableWriter.sameScopes(variable.scopes, entry.scopes)) {
      try {
        variable.scopes = [...entry.scopes] as VariableScope[]
      } catch (error) {
        warnings.push(CURRENT.t('messages.push.scopesFailed', { name: entry.name, error: errorText(error) }))
      }
    }
    let codeSyntax = false
    for (const platform of PLATFORMS) {
      const next = entry.codeSyntax?.[platform]
      const current = variable.codeSyntax?.[platform]
      if ((next ?? '') === (current ?? '')) continue
      if (next) variable.setVariableCodeSyntax(platform, next)
      else variable.removeVariableCodeSyntax(platform)
      codeSyntax = true
    }
    if ((variable.description ?? '') !== entry.description) variable.description = entry.description
    if (variable.hiddenFromPublishing !== entry.hiddenFromPublishing) {
      try {
        variable.hiddenFromPublishing = entry.hiddenFromPublishing
      } catch {}
    }
    variable.setPluginData(PLUGIN_DATA_KEYS.tokenId, entry.tokenId)
    variable.setPluginData(COLLECTION_DATA_KEYS.projectId, projectId)
    return { codeSyntax, warnings }
  }

  static toFigma(value: FigmaNativeValue | undefined, type: ResolvedType): VariableValue | null {
    if (value === undefined || value === null) return null
    if (type === 'COLOR') {
      return typeof value === 'object' ? { r: value.r, g: value.g, b: value.b, a: value.a ?? 1 } : null
    }
    if (type === 'FLOAT') return typeof value === 'number' && Number.isFinite(value) ? value : null
    if (type === 'STRING') return typeof value === 'string' ? value : null
    return typeof value === 'boolean' ? value : null
  }

  static sameModeValue(current: PullModeValueV3 | null, expected: PullModeValueV3): boolean {
    if (!current) return false
    if ('alias' in expected) return 'alias' in current && current.alias === expected.alias
    if ('alias' in current) return false
    return VariableValueCodec.sameFigmaValue(current.value as VariableValue, expected.value as VariableValue)
  }
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
