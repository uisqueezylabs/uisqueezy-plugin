/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type {
  FigmaNativeValue,
  ICodeSyntax,
  IPullCollectionV3,
  IPullVariableV3,
  PullModeValueV3,
  VariableScope,
} from '@contract/v3'
import { MODES_LIMITED_DATA_KEY, PLUGIN_DATA_KEYS } from '../../figma'
import { VariableAliasGuard } from '../guards/variable-alias.guard'
import type { IPullSourceV3 } from './pull-source-v3'

/**
 * Maps Figma collections and variables to pull v3 as they are: raw values, aliases with their
 * resolved value, scopes, code syntax. No classification; the backend decides what a variable is.
 */
export class PullVariableMapper {
  constructor(private readonly source: IPullSourceV3) {
    this.collectionsById = new Map(source.collections.map((collection) => [collection.id, collection]))
  }

  private readonly collectionsById: Map<string, VariableCollection>
  /** Resolved alias values by target, collection and mode: many variables point at the same few. */
  private readonly resolved = new Map<string, Promise<FigmaNativeValue | null>>()

  collection(collection: VariableCollection): IPullCollectionV3 {
    const mapped: IPullCollectionV3 = {
      id: collection.id,
      name: collection.name,
      defaultModeId: collection.defaultModeId,
      modes: collection.modes.map((mode) => ({ id: mode.modeId, name: mode.name })),
      hiddenFromPublishing: collection.hiddenFromPublishing === true,
    }
    if (collection.key) mapped.key = collection.key
    if (collection.getPluginData(MODES_LIMITED_DATA_KEY) === '1') mapped.modesLimited = true
    const parent = (collection as { parentVariableCollectionId?: string }).parentVariableCollectionId
    if (parent) mapped.parentCollectionId = parent
    return mapped
  }

  async variable(variable: Variable, collection: VariableCollection): Promise<IPullVariableV3> {
    const valuesByMode: Record<string, PullModeValueV3> = {}
    for (const mode of collection.modes) {
      const value = await this.modeValueOf(variable.valuesByMode[mode.modeId], collection.id, mode.modeId)
      if (value) valuesByMode[mode.modeId] = value
    }

    const mapped: IPullVariableV3 = {
      id: variable.id,
      collectionId: collection.id,
      name: variable.name,
      resolvedType: variable.resolvedType,
      scopes: [...(variable.scopes ?? [])] as VariableScope[],
      valuesByMode,
    }
    if (variable.key) mapped.key = variable.key
    const codeSyntax = PullVariableMapper.codeSyntax(variable.codeSyntax)
    if (codeSyntax) mapped.codeSyntax = codeSyntax
    if (variable.description) mapped.description = variable.description
    if (variable.hiddenFromPublishing) mapped.hiddenFromPublishing = true
    const tokenId = variable.getPluginData(PLUGIN_DATA_KEYS.tokenId)
    if (tokenId) mapped.uisqueezy = { tokenId }
    return mapped
  }

  /** A mode without a usable value (missing, cycle, unreadable library target) is left out. */
  async modeValueOf(
    raw: VariableValue | undefined,
    collectionId: string,
    modeId: string,
  ): Promise<PullModeValueV3 | null> {
    if (raw === undefined || raw === null) return null
    if (!VariableAliasGuard.isAlias(raw)) {
      const value = PullVariableMapper.native(raw)
      return value === null ? null : { value }
    }

    const key = `${raw.id}\u0000${collectionId}\u0000${modeId}`
    let pending = this.resolved.get(key)
    if (!pending) {
      pending = this.resolve(raw.id, collectionId, modeId, new Set())
      this.resolved.set(key, pending)
    }
    const resolved = await pending
    if (resolved === null) return null
    const target = await this.source.getVariableById(raw.id)
    return target?.remote && target.key
      ? { alias: raw.id, aliasKey: target.key, resolvedValue: resolved }
      : { alias: raw.id, resolvedValue: resolved }
  }

  /** Follows aliases like Figma shows them: same collection keeps the mode, another uses its default. */
  private async resolve(
    targetId: string,
    collectionId: string,
    modeId: string,
    visited: Set<string>,
  ): Promise<FigmaNativeValue | null> {
    if (visited.has(targetId)) return null
    visited.add(targetId)
    const target = await this.source.getVariableById(targetId)
    if (!target) return null

    const sameCollection = target.variableCollectionId === collectionId
    const targetCollection = this.collectionsById.get(target.variableCollectionId)
    const targetMode = sameCollection
      ? modeId
      : (targetCollection?.defaultModeId ?? Object.keys(target.valuesByMode)[0] ?? '')
    const value = target.valuesByMode[targetMode]
    if (value === undefined || value === null) return null
    return VariableAliasGuard.isAlias(value)
      ? this.resolve(value.id, target.variableCollectionId, targetMode, visited)
      : PullVariableMapper.native(value)
  }

  static native(value: VariableValue): FigmaNativeValue | null {
    if (typeof value === 'number' || typeof value === 'string' || typeof value === 'boolean') return value
    if (value && typeof value === 'object' && 'r' in value && 'g' in value && 'b' in value) {
      const rgba = value as RGBA | RGB
      return { r: rgba.r, g: rgba.g, b: rgba.b, a: 'a' in rgba ? rgba.a : 1 }
    }
    return null
  }

  private static codeSyntax(value: Variable['codeSyntax'] | undefined): ICodeSyntax | null {
    if (!value) return null
    const mapped: ICodeSyntax = {}
    if (value.WEB) mapped.WEB = value.WEB
    if (value.ANDROID) mapped.ANDROID = value.ANDROID
    if (value.iOS) mapped.iOS = value.iOS
    return Object.keys(mapped).length ? mapped : null
  }
}
