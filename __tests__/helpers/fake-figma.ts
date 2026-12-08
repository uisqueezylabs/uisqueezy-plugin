/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

/**
 * Minimal stand-ins for Figma variables and collections: only the fields pull reads.
 * Not a Figma emulator; anything else on the objects is undefined.
 */

import type { IVariableSource, VariableAlias } from '@sandbox/pull'
import type { IPushFigmaApi } from '@sandbox/push'

export interface IFakeVariableInit {
  id: string
  name: string
  collection: string
  type: VariableResolvedDataType
  scopes?: VariableScope[]
  values: Record<string, VariableValue>
  pluginData?: Record<string, string>
  remote?: boolean
}

export function fakeVariable(init: IFakeVariableInit): Variable {
  const pluginData = { ...(init.pluginData || {}) }
  return {
    id: init.id,
    name: init.name,
    variableCollectionId: init.collection,
    resolvedType: init.type,
    scopes: init.scopes ?? ['ALL_SCOPES'],
    valuesByMode: init.values,
    remote: init.remote ?? false,
    getPluginData: (key: string) => pluginData[key] ?? '',
    setPluginData: (key: string, value: string) => {
      pluginData[key] = value
    },
  } as unknown as Variable
}

export function fakeCollection(
  id: string,
  name: string,
  modes: Array<[string, string]>,
  pluginData: Record<string, string> = {},
): VariableCollection {
  return {
    id,
    name,
    defaultModeId: modes[0][0],
    modes: modes.map(([modeId, modeName]) => ({ modeId, name: modeName })),
    hiddenFromPublishing: false,
    getPluginData: (key: string) => pluginData[key] ?? '',
  } as unknown as VariableCollection
}

export function fakeSource(collections: VariableCollection[], variables: Variable[]): IVariableSource {
  const byId = new Map(variables.map((variable) => [variable.id, variable]))
  return {
    collections,
    variables,
    getVariableById: async (id) => byId.get(id) ?? null,
  }
}

export const alias = (id: string): VariableAlias => ({ type: 'VARIABLE_ALIAS', id })

/** Stubs the `figma` global for code that posts progress to the UI. */
export function stubFigmaGlobal(): { messages: unknown[] } {
  const messages: unknown[] = []
  ;(globalThis as unknown as { figma: unknown }).figma = {
    ui: { postMessage: (message: unknown) => messages.push(message) },
  }
  return { messages }
}

// ─── Writable file for push tests ──────────────────────────────────────────────

export interface IFakeFileOptions {
  /** Highest number of modes a collection accepts (Figma plan limit). */
  maxModes?: number
}

/**
 * An in-memory Figma file implementing the calls push makes. Collections and variables behave
 * like Figma's for what push touches: modes, values, aliases, names, code syntax, pluginData.
 */
export class FakeFigmaFile implements IPushFigmaApi {
  collections: VariableCollection[] = []
  variables: Variable[] = []
  private readonly trashed: { collections: VariableCollection[]; variables: Variable[] } = {
    collections: [],
    variables: [],
  }
  private nextId = 1

  constructor(private readonly options: IFakeFileOptions = {}) {}

  /** Modes as names, or [modeId, name] pairs to match manifest fixtures. */
  addCollection(
    name: string,
    modes: Array<string | [string, string]>,
    id = `VariableCollectionId:${this.nextId++}:0`,
  ): VariableCollection {
    const pluginData: Record<string, string> = {}
    const maxModes = this.options.maxModes ?? 40
    let modeSeq = 0
    const collection = {
      id,
      name,
      remote: false,
      modes: modes.map((mode) =>
        Array.isArray(mode) ? { modeId: mode[0], name: mode[1] } : { modeId: `${id}/m${modeSeq++}`, name: mode },
      ),
      get defaultModeId() {
        return this.modes[0].modeId
      },
      getPluginData: (key: string) => pluginData[key] ?? '',
      setPluginData: (key: string, value: string) => {
        pluginData[key] = value
      },
      addMode(modeName: string) {
        if (this.modes.length >= maxModes) throw new Error('Limited to 1 modes only')
        const modeId = `${id}/m${modeSeq++}`
        this.modes.push({ modeId, name: modeName })
        return modeId
      },
      renameMode(modeId: string, modeName: string) {
        const mode = this.modes.find((item) => item.modeId === modeId)
        if (mode) mode.name = modeName
      },
    }
    this.collections.push(collection as unknown as VariableCollection)
    return collection as unknown as VariableCollection
  }

  addVariable(
    name: string,
    collection: VariableCollection,
    type: VariableResolvedDataType,
    values: Record<string, VariableValue> = {},
    id = `VariableID:${this.nextId++}:0`,
  ): Variable {
    const pluginData: Record<string, string> = {}
    const file = this
    const variable = {
      id,
      remote: false,
      resolvedType: type,
      variableCollectionId: collection.id,
      valuesByMode: { ...values } as Record<string, VariableValue>,
      codeSyntax: {} as Record<string, string>,
      scopes: ['ALL_SCOPES'],
      _name: name,
      get name() {
        return this._name
      },
      set name(next: string) {
        if (
          file.variables.some(
            (other) =>
              other !== (this as unknown) && other.variableCollectionId === collection.id && other.name === next,
          )
        ) {
          throw new Error(`A variable named "${next}" already exists`)
        }
        this._name = next
      },
      getPluginData: (key: string) => pluginData[key] ?? '',
      setPluginData: (key: string, value: string) => {
        pluginData[key] = value
      },
      setValueForMode(modeId: string, value: VariableValue) {
        const target = value as VariableAlias
        if (target?.type === 'VARIABLE_ALIAS' && target.id === this.id) throw new Error('Alias cycle')
        this.valuesByMode[modeId] = value
      },
      setVariableCodeSyntax(platform: string, value: string) {
        this.codeSyntax[platform] = value
      },
      remove() {
        file.variables = file.variables.filter((other) => other !== (this as unknown))
      },
    }
    this.variables.push(variable as unknown as Variable)
    return variable as unknown as Variable
  }

  /**
   * Deletes a collection the way the Variables panel does: gone from the local lists, still
   * returned by id (Figma keeps it for undo).
   */
  deleteInPanel(collection: VariableCollection): void {
    const variables = this.variables.filter((variable) => variable.variableCollectionId === collection.id)
    this.collections = this.collections.filter((item) => item !== collection)
    this.variables = this.variables.filter((variable) => !variables.includes(variable))
    this.trashed.collections.push(collection)
    this.trashed.variables.push(...variables)
  }

  byName(name: string): Variable | undefined {
    return this.variables.find((variable) => variable.name === name)
  }

  async getLocalCollections() {
    return [...this.collections]
  }

  async getLocalVariables() {
    return [...this.variables]
  }

  async getCollectionById(id: string) {
    return [...this.collections, ...this.trashed.collections].find((collection) => collection.id === id) ?? null
  }

  async getVariableById(id: string) {
    return [...this.variables, ...this.trashed.variables].find((variable) => variable.id === id) ?? null
  }

  createCollection(name: string) {
    return this.addCollection(name, ['Mode 1'])
  }

  createVariable(name: string, collection: VariableCollection, type: VariableResolvedDataType) {
    if (this.variables.some((variable) => variable.variableCollectionId === collection.id && variable.name === name)) {
      throw new Error(`A variable named "${name}" already exists`)
    }
    return this.addVariable(name, collection, type)
  }

  createAlias(target: Variable): VariableAlias {
    return { type: 'VARIABLE_ALIAS', id: target.id }
  }
}
