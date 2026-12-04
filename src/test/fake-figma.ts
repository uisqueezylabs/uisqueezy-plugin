// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

/**
 * Minimal stand-ins for Figma variables and collections: only the fields pull reads.
 * Not a Figma emulator; anything else on the objects is undefined.
 */

import type { VariableAlias, VariableSource } from '../app/plugin/pull-v2'

export interface FakeVariableInit {
  id: string
  name: string
  collection: string
  type: VariableResolvedDataType
  scopes?: VariableScope[]
  values: Record<string, VariableValue>
  pluginData?: Record<string, string>
  remote?: boolean
}

export function fakeVariable(init: FakeVariableInit): Variable {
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

export function fakeCollection(id: string, name: string, modes: Array<[string, string]>): VariableCollection {
  return {
    id,
    name,
    defaultModeId: modes[0][0],
    modes: modes.map(([modeId, modeName]) => ({ modeId, name: modeName })),
    hiddenFromPublishing: false,
  } as unknown as VariableCollection
}

export function fakeSource(collections: VariableCollection[], variables: Variable[]): VariableSource {
  const byId = new Map(variables.map(variable => [variable.id, variable]))
  return {
    collections,
    variables,
    getVariableById: async id => byId.get(id) ?? null,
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
