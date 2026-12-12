/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IFigmaModeValue, IPushModeValue, IPushVariable } from '@contract'
import { CURRENT } from '@/i18n/i18n'
import { PLUGIN_DATA_KEYS } from '../../figma'
import { VariableAliasGuard } from '../../pull/guards/variable-alias.guard'
import { VariableValueCodec } from '../codecs/variable-value.codec'
import type { IPushFigmaApi } from '../interfaces'
import { COLLECTION_DATA_KEYS } from './applier.constants'
import type { DesiredValue, IResolvedCollection } from './applier.types'

/**
 * Locates, compares, and writes individual push variables in Figma.
 */
export class PushVariableWriter {
  static find(variable: IPushVariable, target: IResolvedCollection, locals: Variable[]): Variable | null {
    if (variable.figmaVariableId) {
      const byId = locals.find((item) => item.id === variable.figmaVariableId)
      if (byId) return byId
    }
    const inTarget = locals.filter((item) => item.variableCollectionId === target.collection.id)
    return (
      inTarget.find((item) => item.getPluginData(PLUGIN_DATA_KEYS.tokenId) === variable.tokenId) ??
      inTarget.find((item) => {
        if (item.name !== variable.name) return false
        const owner = item.getPluginData(PLUGIN_DATA_KEYS.tokenId)
        return !owner || owner === variable.tokenId
      }) ??
      null
    )
  }

  /**
   * A variable by id, only if it is still in the file. Figma returns a variable deleted in the file
   * by id (undo keeps it), so a local one must be in `locals`; a remote (library) one is taken as is.
   */
  static async findLive(id: string, locals: Variable[], api: IPushFigmaApi): Promise<Variable | null> {
    const local = locals.find((item) => item.id === id)
    if (local) return local
    const byId = await api.getVariableById(id)
    return byId?.remote ? byId : null
  }

  /** Current Figma value of one mode in pull v2 form, for the baseline check and the ack. */
  static async currentModeValue(
    variable: Variable,
    modeId: string,
    entry: IPushVariable,
    api: IPushFigmaApi,
    resolvedHint?: VariableValue | null,
  ): Promise<IFigmaModeValue | null> {
    const raw = variable.valuesByMode[modeId]
    if (raw === undefined || raw === null) return null

    if (VariableAliasGuard.isAlias(raw)) {
      let resolved: VariableValue | null | undefined = resolvedHint
      if (resolved === undefined || resolved === null) {
        const seen = new Set<string>()
        let next: VariableValue | undefined = raw
        while (VariableAliasGuard.isAlias(next) && !seen.has(next.id)) {
          seen.add(next.id)
          const target: Variable | null = await api.getVariableById(next.id)
          if (!target) break
          const values: VariableValue[] = Object.values(target.valuesByMode)
          next = values[0]
        }
        resolved = VariableAliasGuard.isAlias(next) ? null : (next ?? null)
      }
      const resolvedValue = resolved === null ? null : VariableValueCodec.formatPullValue(resolved, entry.pullFormat)
      return resolvedValue === null ? null : { alias: raw.id, resolvedValue }
    }

    const value = VariableValueCodec.formatPullValue(raw, entry.pullFormat)
    return value === null ? null : { value }
  }

  static async differsFromBaseline(variable: Variable, entry: IPushVariable, api: IPushFigmaApi): Promise<boolean> {
    const baseline = entry.figmaBaseline
    if (!baseline) return false

    const modes: Array<[string, IFigmaModeValue]> = baseline.valuesByMode
      ? Object.entries(baseline.valuesByMode)
      : baseline.value !== undefined
        ? [[Object.keys(variable.valuesByMode)[0], { value: baseline.value }]]
        : []

    for (const [modeId, expected] of modes) {
      if (!(modeId in variable.valuesByMode)) continue
      const raw = variable.valuesByMode[modeId]
      if (expected.alias !== undefined) {
        if (!VariableAliasGuard.isAlias(raw) || raw.id !== expected.alias) return true
        continue
      }
      if (VariableAliasGuard.isAlias(raw)) return true
      const current = await PushVariableWriter.currentModeValue(variable, modeId, entry, api)
      if (!VariableValueCodec.samePullValue(current?.value, expected.value)) return true
    }
    return false
  }

  static async desiredValues(
    entry: IPushVariable,
    modeIds: Map<string, string>,
    written: Map<string, Variable>,
    locals: Variable[],
    api: IPushFigmaApi,
  ): Promise<DesiredValue[]> {
    const desired: DesiredValue[] = []

    for (const [modeKey, modeValue] of Object.entries(entry.valuesByMode) as Array<[string, IPushModeValue]>) {
      const modeId = modeIds.get(modeKey)
      if (!modeId) continue

      const resolved = VariableValueCodec.toFigmaValue(modeValue.resolvedValue, entry.resolvedType)
      if (modeValue.aliasTokenId || modeValue.alias) {
        const target =
          (modeValue.aliasTokenId ? written.get(modeValue.aliasTokenId) : undefined) ??
          (modeValue.alias ? await PushVariableWriter.findLive(modeValue.alias, locals, api) : null)
        if (target && target.resolvedType === entry.resolvedType) {
          desired.push({ modeId, kind: 'alias', target, resolved })
          continue
        }
        if (resolved !== null) desired.push({ modeId, kind: 'literal', value: resolved })
        continue
      }

      const value = VariableValueCodec.toFigmaValue(modeValue.value, entry.resolvedType)
      if (value !== null) desired.push({ modeId, kind: 'literal', value })
    }

    return desired
  }

  static writeValue(variable: Variable, desired: DesiredValue, api: IPushFigmaApi): VariableValue | null {
    if (desired.kind === 'alias') {
      try {
        variable.setValueForMode(desired.modeId, api.createAlias(desired.target))
        return desired.resolved
      } catch {
        if (desired.resolved === null)
          throw new Error(CURRENT.t('messages.push.linkFailed', { name: desired.target.name }))
        variable.setValueForMode(desired.modeId, desired.resolved)
        return desired.resolved
      }
    }
    variable.setValueForMode(desired.modeId, desired.value)
    return desired.value
  }

  static isSame(variable: Variable, desired: DesiredValue): boolean {
    const current = variable.valuesByMode[desired.modeId]
    if (desired.kind === 'alias') return VariableAliasGuard.isAlias(current) && current.id === desired.target.id
    return !VariableAliasGuard.isAlias(current) && VariableValueCodec.sameFigmaValue(current, desired.value)
  }

  static writePluginData(variable: Variable, entry: IPushVariable, projectId: string): void {
    variable.setPluginData(PLUGIN_DATA_KEYS.tokenId, entry.tokenId)
    variable.setPluginData(PLUGIN_DATA_KEYS.group, entry.group)
    variable.setPluginData(PLUGIN_DATA_KEYS.number, entry.number === undefined ? '' : String(entry.number))
    variable.setPluginData(PLUGIN_DATA_KEYS.pullFormat, entry.pullFormat)
    variable.setPluginData(COLLECTION_DATA_KEYS.projectId, projectId)
  }

  static sameScopes(current: readonly string[] | undefined, next: readonly string[]): boolean {
    if (!current || current.length !== next.length) return false
    const set = new Set(current)
    return next.every((scope) => set.has(scope))
  }
}
