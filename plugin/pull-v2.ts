// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

/**
 * Pull v2 additions (uisqueezy-backend/docs/figma-pull-contract.md §2): every payload item
 * carries its Figma identity and its value in every mode of its collection, so the backend can
 * link tokens to variables by id, turn aliases into references and multi-mode collections into
 * mode axes.
 */

import type { FigmaValuesByMode, IFigmaModeValue, IFigmaPullCollection, IFigmaVariableFields } from '@contract'
import { MODES_LIMITED_DATA_KEY } from './plugin-data'

/** Where pull reads variables from: the Figma API in the plugin, plain objects in tests. */
export interface IVariableSource {
  collections: VariableCollection[]
  variables: Variable[]
  getVariableById(id: string): Promise<Variable | null>
}

export async function figmaVariableSource(): Promise<IVariableSource> {
  const [collections, variables] = await Promise.all([
    figma.variables.getLocalVariableCollectionsAsync(),
    figma.variables.getLocalVariablesAsync(),
  ])
  return {
    collections,
    variables,
    getVariableById: (id) => figma.variables.getVariableByIdAsync(id),
  }
}

export type VariableAlias = { type: 'VARIABLE_ALIAS'; id: string }

export function isVariableAlias(value: unknown): value is VariableAlias {
  return typeof value === 'object' && value !== null && (value as { type?: unknown }).type === 'VARIABLE_ALIAS'
}

/** Turns a resolved Figma value into the string the payload uses for this variable (`value` / `hex`). */
export type ValueFormatter = (raw: VariableValue) => string | null

export interface IModeContext {
  source: IVariableSource
  collectionsById: Map<string, VariableCollection>
}

export function createModeContext(source: IVariableSource): IModeContext {
  return { source, collectionsById: new Map(source.collections.map((collection) => [collection.id, collection])) }
}

/**
 * Follows an alias chain to a literal, as Figma shows it in `modeId` of `collectionId`: inside the
 * same collection the mode carries over, another collection is read in its default mode.
 * null for remote (library) targets and cycles.
 */
export async function resolveAliasInMode(
  alias: VariableAlias,
  collectionId: string,
  modeId: string,
  context: IModeContext,
  visited: Set<string> = new Set(),
): Promise<VariableValue | null> {
  if (visited.has(alias.id)) return null
  visited.add(alias.id)

  const target = await context.source.getVariableById(alias.id)
  if (!target) return null
  const targetCollection = context.collectionsById.get(target.variableCollectionId)
  if (!targetCollection) return null

  const targetMode = target.variableCollectionId === collectionId ? modeId : targetCollection.defaultModeId
  const value = target.valuesByMode[targetMode]
  if (value === undefined || value === null) return null

  return isVariableAlias(value)
    ? resolveAliasInMode(value, target.variableCollectionId, targetMode, context, visited)
    : value
}

/**
 * Figma id, collection id and the value in every mode, in pull v2 form:
 * `{ value }` for a literal, `{ alias, resolvedValue }` for an alias (alias = the direct target).
 * A mode whose value cannot be resolved (remote library, cycle, unsupported value) is left out.
 */
export async function figmaFieldsFor(
  variable: Variable,
  collection: VariableCollection,
  format: ValueFormatter,
  context: IModeContext,
): Promise<Required<IFigmaVariableFields>> {
  const valuesByMode: FigmaValuesByMode = {}

  for (const mode of collection.modes) {
    const raw = variable.valuesByMode[mode.modeId]
    if (raw === undefined || raw === null) continue

    if (isVariableAlias(raw)) {
      const resolved = await resolveAliasInMode(raw, collection.id, mode.modeId, context)
      const resolvedValue = resolved === null || isVariableAlias(resolved) ? null : format(resolved)
      if (resolvedValue === null) continue
      valuesByMode[mode.modeId] = { alias: raw.id, resolvedValue } satisfies IFigmaModeValue
      continue
    }

    const value = format(raw)
    if (value !== null) valuesByMode[mode.modeId] = { value }
  }

  return { figmaVariableId: variable.id, figmaCollectionId: collection.id, valuesByMode }
}

/**
 * `modesLimited` tells UISqueezy the file could not hold every mode, so it must not archive the
 * modes missing here.
 */
export function toPullCollection(collection: VariableCollection): IFigmaPullCollection {
  return {
    id: collection.id,
    name: collection.name,
    defaultModeId: collection.defaultModeId,
    modes: collection.modes.map((mode) => ({ id: mode.modeId, name: mode.name })),
    ...(collection.getPluginData(MODES_LIMITED_DATA_KEY) === '1' ? { modesLimited: true } : {}),
  }
}

/** UTF-8 size of a string without TextEncoder (not guaranteed on the Figma main thread). */
export function utf8ByteLength(text: string): number {
  let bytes = 0
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    if (code < 0x80) bytes += 1
    else if (code < 0x800) bytes += 2
    else if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
      bytes += 4
      i++
    } else bytes += 3
  }
  return bytes
}

/** The backend rejects bodies over 1 MiB with 413 (Fastify default). */
export const MAX_PULL_BODY_BYTES = 1024 * 1024

export const PULL_TOO_LARGE_MESSAGE =
  'This Figma file has more variables than UISqueezy accepts in one pull (1 MB). ' +
  'Remove unused collections or split them into another file and try again.'
