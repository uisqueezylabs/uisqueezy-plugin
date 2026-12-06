// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

/** The Figma variables API calls push makes; a fake implements it in tests. */
export interface IPushFigmaApi {
  getLocalCollections(): Promise<VariableCollection[]>
  getLocalVariables(): Promise<Variable[]>
  getCollectionById(id: string): Promise<VariableCollection | null>
  getVariableById(id: string): Promise<Variable | null>
  createCollection(name: string): VariableCollection
  createVariable(name: string, collection: VariableCollection, type: VariableResolvedDataType): Variable
  createAlias(target: Variable): VariableAlias
}

export function figmaPushApi(): IPushFigmaApi {
  return {
    getLocalCollections: () => figma.variables.getLocalVariableCollectionsAsync(),
    getLocalVariables: () => figma.variables.getLocalVariablesAsync(),
    getCollectionById: (id) => figma.variables.getVariableCollectionByIdAsync(id),
    getVariableById: (id) => figma.variables.getVariableByIdAsync(id),
    createCollection: (name) => figma.variables.createVariableCollection(name),
    createVariable: (name, collection, type) => figma.variables.createVariable(name, collection, type),
    createAlias: (target) => figma.variables.createVariableAlias(target),
  }
}
