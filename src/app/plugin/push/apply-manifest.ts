// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

/**
 * Push v2, step 2 (uisqueezy-backend/docs/figma-push-contract.md §2–3): writes a manifest into the
 * Figma file and builds the ack that tells UISqueezy what was written.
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

import type {
  FigmaModeValue,
  FigmaPushAck,
  FigmaPushManifest,
  FigmaValuesByMode,
  PushAckEntry,
  PushCollection,
  PushModeValue,
  PushVariable,
} from '../../../contract'
import { MODES_LIMITED_DATA_KEY, PLUGIN_DATA_KEYS } from '../plugin-data'
import { isVariableAlias } from '../pull-v2'
import type { PushFigmaApi } from './figma-api'
import { formatPullValue, samePullValue, sameFigmaValue, toFigmaValue } from './values'

export const COLLECTION_DATA_KEYS = {
  projectId: 'uisqueezy.projectId',
  collectionKey: 'uisqueezy.collectionKey',
  modesLimited: MODES_LIMITED_DATA_KEY,
} as const

export interface ApplyOptions {
  projectId: string
  api: PushFigmaApi
  /** Tokens the user chose to write even though Figma changed them since the last sync. */
  overwriteTokenIds?: ReadonlySet<string>
  /** `deletedInUISqueezy` variables the user chose to remove from the file. */
  deleteVariableIds?: ReadonlySet<string>
  /** `deletedInUISqueezy` variables no longer in the file (removed by hand). */
  goneVariableIds?: ReadonlySet<string>
  onProgress?: (message: string) => void
}

export interface PushConflict {
  tokenId: string
  name: string
  module: string
}

export interface PushFailure {
  tokenId: string
  name: string
  error: string
}

export interface ApplyResult {
  ack: FigmaPushAck
  created: number
  updated: number
  unchanged: number
  /** Variables removed from the file (deleted in UISqueezy) or already gone; reported as deleted. */
  deleted: number
  /** Variables whose code syntax (WEB) changed without a value change. */
  codeSyntaxUpdated: number
  conflicts: PushConflict[]
  failures: PushFailure[]
  /** Things that did not stop the push (a mode Figma would not add, a rename it refused). */
  warnings: string[]
}

interface ResolvedCollection {
  manifest: PushCollection
  collection: VariableCollection
  /** Manifest mode key → Figma mode id; a key is missing when Figma refused to add the mode. */
  modeIds: Map<string, string>
}

type DesiredValue =
  | { modeId: string; kind: 'literal'; value: VariableValue }
  | { modeId: string; kind: 'alias'; target: Variable; resolved: VariableValue | null }

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error))

async function resolveCollections(
  manifest: FigmaPushManifest,
  options: ApplyOptions,
  warnings: string[],
): Promise<Map<string, ResolvedCollection>> {
  const { api, projectId } = options
  const locals = await api.getLocalCollections()
  const resolved = new Map<string, ResolvedCollection>()

  for (const entry of manifest.collections) {
    let collection: VariableCollection | null = null
    if (entry.figmaCollectionId) {
      const byId = await api.getCollectionById(entry.figmaCollectionId)
      if (byId && !byId.remote) collection = byId
    }
    collection ??= locals.find(item =>
      item.getPluginData(COLLECTION_DATA_KEYS.projectId) === projectId
      && item.getPluginData(COLLECTION_DATA_KEYS.collectionKey) === entry.key,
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
        (mode.figmaModeId ? current.find(item => item.modeId === mode.figmaModeId && !taken.has(item.modeId)) : undefined)
        ?? current.find(item => item.name === mode.name && !taken.has(item.modeId))

      let modeId = match?.modeId
      if (!modeId && mode.isDefault) {
        // The default mode is the collection's first mode. Rename it only in a collection we just made.
        modeId = collection.defaultModeId
        if (created) collection.renameMode(modeId, mode.name)
      }
      if (!modeId) {
        try {
          modeId = collection.addMode(mode.name)
        } catch (error) {
          warnings.push(`Mode "${mode.name}" could not be added to "${collection.name}" (${errorText(error)}). Its values were not written.`)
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
function modeIdsForForeignCollection(target: ResolvedCollection, collection: VariableCollection): Map<string, string> {
  const map = new Map<string, string>()
  for (const mode of target.manifest.modes) {
    const match = collection.modes.find(item => item.name === mode.name)
    if (match) map.set(mode.key, match.modeId)
    else if (mode.isDefault) map.set(mode.key, collection.defaultModeId)
  }
  return map
}

async function findVariable(
  variable: PushVariable,
  target: ResolvedCollection,
  locals: Variable[],
  api: PushFigmaApi,
): Promise<Variable | null> {
  if (variable.figmaVariableId) {
    const byId = await api.getVariableById(variable.figmaVariableId)
    if (byId && !byId.remote) return byId
  }
  const inTarget = locals.filter(item => item.variableCollectionId === target.collection.id)
  return inTarget.find(item => item.getPluginData(PLUGIN_DATA_KEYS.tokenId) === variable.tokenId)
    ?? inTarget.find(item => {
      if (item.name !== variable.name) return false
      const owner = item.getPluginData(PLUGIN_DATA_KEYS.tokenId)
      return !owner || owner === variable.tokenId // never take over another token's variable
    })
    ?? null
}

/** Current Figma value of one mode in pull v2 form, for the baseline check and the ack. */
async function currentModeValue(
  variable: Variable,
  modeId: string,
  entry: PushVariable,
  api: PushFigmaApi,
  resolvedHint?: VariableValue | null,
): Promise<FigmaModeValue | null> {
  const raw = variable.valuesByMode[modeId]
  if (raw === undefined || raw === null) return null

  if (isVariableAlias(raw)) {
    let resolved: VariableValue | null | undefined = resolvedHint
    if (resolved === undefined || resolved === null) {
      // Follow the chain in the target's default mode; enough for a comparison value.
      const seen = new Set<string>()
      let next: VariableValue | undefined = raw
      while (isVariableAlias(next) && !seen.has(next.id)) {
        seen.add(next.id)
        const target: Variable | null = await api.getVariableById(next.id)
        if (!target) break
        const values: VariableValue[] = Object.values(target.valuesByMode)
        next = values[0]
      }
      resolved = isVariableAlias(next) ? null : next ?? null
    }
    const resolvedValue = resolved === null ? null : formatPullValue(resolved, entry.pullFormat)
    return resolvedValue === null ? null : { alias: raw.id, resolvedValue }
  }

  const value = formatPullValue(raw, entry.pullFormat)
  return value === null ? null : { value }
}

export async function differsFromBaseline(
  variable: Variable,
  entry: PushVariable,
  api: PushFigmaApi,
): Promise<boolean> {
  const baseline = entry.figmaBaseline
  if (!baseline) return false

  const modes: Array<[string, FigmaModeValue]> = baseline.valuesByMode
    ? Object.entries(baseline.valuesByMode)
    : baseline.value !== undefined
    ? [[Object.keys(variable.valuesByMode)[0], { value: baseline.value }]]
    : []

  for (const [modeId, expected] of modes) {
    if (!(modeId in variable.valuesByMode)) continue // the mode is gone; nothing to compare
    const raw = variable.valuesByMode[modeId]
    if (expected.alias !== undefined) {
      if (!isVariableAlias(raw) || raw.id !== expected.alias) return true
      continue
    }
    if (isVariableAlias(raw)) return true
    const current = await currentModeValue(variable, modeId, entry, api)
    if (!samePullValue(current?.value, expected.value)) return true
  }
  return false
}

async function desiredValues(
  entry: PushVariable,
  modeIds: Map<string, string>,
  written: Map<string, Variable>,
  api: PushFigmaApi,
): Promise<DesiredValue[]> {
  const desired: DesiredValue[] = []

  for (const [modeKey, modeValue] of Object.entries(entry.valuesByMode) as Array<[string, PushModeValue]>) {
    const modeId = modeIds.get(modeKey)
    if (!modeId) continue

    const resolved = toFigmaValue(modeValue.resolvedValue, entry.resolvedType)
    if (modeValue.aliasTokenId || modeValue.alias) {
      const target =
        (modeValue.aliasTokenId ? written.get(modeValue.aliasTokenId) : undefined)
        ?? (modeValue.alias ? await api.getVariableById(modeValue.alias) : null)
      if (target && target.resolvedType === entry.resolvedType) {
        desired.push({ modeId, kind: 'alias', target, resolved })
        continue
      }
      // The target could not be written or found: keep the value, lose the link.
      if (resolved !== null) desired.push({ modeId, kind: 'literal', value: resolved })
      continue
    }

    const value = toFigmaValue(modeValue.value, entry.resolvedType)
    if (value !== null) desired.push({ modeId, kind: 'literal', value })
  }

  return desired
}

function writeValue(variable: Variable, desired: DesiredValue, api: PushFigmaApi): VariableValue | null {
  if (desired.kind === 'alias') {
    try {
      variable.setValueForMode(desired.modeId, api.createAlias(desired.target))
      return desired.resolved
    } catch {
      if (desired.resolved === null) throw new Error(`Could not link to "${desired.target.name}"`)
      variable.setValueForMode(desired.modeId, desired.resolved) // e.g. an alias cycle Figma refuses
      return desired.resolved
    }
  }
  variable.setValueForMode(desired.modeId, desired.value)
  return desired.value
}

function isSame(variable: Variable, desired: DesiredValue): boolean {
  const current = variable.valuesByMode[desired.modeId]
  if (desired.kind === 'alias') return isVariableAlias(current) && current.id === desired.target.id
  return !isVariableAlias(current) && sameFigmaValue(current, desired.value)
}

function writePluginData(variable: Variable, entry: PushVariable, projectId: string): void {
  variable.setPluginData(PLUGIN_DATA_KEYS.tokenId, entry.tokenId)
  variable.setPluginData(PLUGIN_DATA_KEYS.group, entry.group)
  variable.setPluginData(PLUGIN_DATA_KEYS.number, entry.number === undefined ? '' : String(entry.number))
  variable.setPluginData(PLUGIN_DATA_KEYS.pullFormat, entry.pullFormat)
  variable.setPluginData(COLLECTION_DATA_KEYS.projectId, projectId)
}

function sameScopes(current: readonly string[] | undefined, next: readonly string[]): boolean {
  if (!current || current.length !== next.length) return false
  const set = new Set(current)
  return next.every(scope => set.has(scope))
}

function ackCollection(collection: VariableCollection, key?: string): FigmaPushAck['collections'][number] {
  return {
    ...(key ? { key } : {}),
    id: collection.id,
    name: collection.name,
    defaultModeId: collection.defaultModeId,
    modes: collection.modes.map(mode => ({ id: mode.modeId, name: mode.name })),
  }
}

export async function applyManifest(manifest: FigmaPushManifest, options: ApplyOptions): Promise<ApplyResult> {
  const { api, projectId } = options
  const overwrite = options.overwriteTokenIds ?? new Set<string>()
  const warnings: string[] = []
  const result: ApplyResult = {
    // generatedAt lets UISqueezy refuse this ack if a newer push or a pull updated the links since
    // (OUTDATED_ACK), e.g. when a stored ack is sent from this device after another device synced.
    ack: { schemaVersion: 2, manifestGeneratedAt: manifest.generatedAt, collections: [], results: [] },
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
  const collections = await resolveCollections(manifest, options, warnings)
  const locals = await api.getLocalVariables()
  const written = new Map<string, Variable>()
  const usedCollections = new Map<string, { collection: VariableCollection; key?: string }>()

  const variables = [...manifest.variables].sort((a, b) => a.order - b.order)
  options.onProgress?.(`Writing ${variables.length} variables...`)

  for (const entry of variables) {
    const fail = (error: string) => {
      result.failures.push({ tokenId: entry.tokenId, name: entry.name, error })
      result.ack.results.push({ status: 'failed', tokenId: entry.tokenId, error })
    }

    const target = collections.get(entry.collectionKey)
    if (!target) {
      fail(`Unknown collection "${entry.collectionKey}" in the manifest`)
      continue
    }

    try {
      let variable = await findVariable(entry, target, locals, api)
      const created = !variable
      if (!variable) {
        variable = api.createVariable(entry.name, target.collection, entry.resolvedType)
        locals.push(variable)
      }
      if (variable.resolvedType !== entry.resolvedType) {
        fail(`"${variable.name}" is a ${variable.resolvedType} variable in Figma, UISqueezy sends ${entry.resolvedType}`)
        continue
      }
      written.set(entry.tokenId, variable)

      if (!created && !overwrite.has(entry.tokenId) && await differsFromBaseline(variable, entry, api)) {
        result.conflicts.push({ tokenId: entry.tokenId, name: entry.name, module: entry.module })
        result.ack.results.push({ status: 'skipped_conflict', tokenId: entry.tokenId })
        continue
      }

      const inTarget = variable.variableCollectionId === target.collection.id
      const owner = inTarget
        ? target.collection
        : await api.getCollectionById(variable.variableCollectionId)
      if (!owner) {
        fail(`The collection of "${variable.name}" is not in this file`)
        continue
      }
      const modeIds = inTarget ? target.modeIds : modeIdsForForeignCollection(target, owner)

      const desired = await desiredValues(entry, modeIds, written, api)
      if (!desired.length) {
        fail('No value could be written for any mode')
        continue
      }

      let changed = created
      const writtenValues: FigmaValuesByMode = {}
      for (const value of desired) {
        let resolved: VariableValue | null = value.kind === 'alias' ? value.resolved : value.value
        if (!isSame(variable, value)) {
          resolved = writeValue(variable, value, api)
          changed = true
        }
        const modeValue = await currentModeValue(variable, value.modeId, entry, api, resolved)
        if (modeValue) writtenValues[value.modeId] = modeValue
      }

      if (variable.name !== entry.name) {
        try {
          variable.name = entry.name
        } catch (error) {
          warnings.push(`"${variable.name}" could not be renamed to "${entry.name}" (${errorText(error)}).`)
        }
      }

      const web = entry.codeSyntax?.WEB
      if (web && variable.codeSyntax?.WEB !== web) {
        variable.setVariableCodeSyntax('WEB', web)
        if (!changed) result.codeSyntaxUpdated++
      }
      if (entry.scopes && !sameScopes(variable.scopes, entry.scopes)) {
        try {
          variable.scopes = [...entry.scopes]
        } catch (error) {
          warnings.push(`The scopes of "${entry.name}" could not be set (${errorText(error)}).`)
        }
      }
      writePluginData(variable, entry, projectId)

      if (!Object.keys(writtenValues).length) {
        fail('The written values could not be read back')
        continue
      }

      const status: PushAckEntry['status'] = created ? 'created' : changed ? 'updated' : 'unchanged'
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
      fail(errorText(error))
    }
  }

  await applyDeletions(manifest, options, result)

  result.ack.collections = [...usedCollections.values()].map(({ collection, key }) => ackCollection(collection, key))
  return result
}

/** After the writes, so nothing written above still points at a removed variable. */
async function applyDeletions(manifest: FigmaPushManifest, options: ApplyOptions, result: ApplyResult): Promise<void> {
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
      result.warnings.push(`A variable deleted in UISqueezy could not be removed from Figma (${errorText(error)}).`)
    }
  }
}

/** Collection names the v1 sync created for this project ("UISqueezy - Name (1a2b3c4d)"). */
export function isLegacySyncCollection(name: string, projectId: string): boolean {
  const shortId = `(${projectId.slice(0, 8)})`
  return name.startsWith(`UISqueezy/${projectId}/`)
    || (name.startsWith('UISqueezy - ') && name.includes(shortId))
}

/**
 * A file synced by the v1 plugin has UISqueezy variables that the backend has never linked. Pushing
 * v2 there would create a second set next to them; one pull links them first.
 */
export async function needsLinkingFirst(manifest: FigmaPushManifest, api: PushFigmaApi): Promise<boolean> {
  const linked = manifest.variables.some(variable => variable.figmaVariableId)
    || manifest.collections.some(collection => collection.figmaCollectionId)
  if (linked) return false
  const collections = await api.getLocalCollections()
  return collections.some(collection => isLegacySyncCollection(collection.name, manifest.projectId))
}
