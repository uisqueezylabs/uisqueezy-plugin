/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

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
