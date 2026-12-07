/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

/** Where pull reads variables from: the Figma API in the plugin, plain objects in tests. */
export interface IVariableSource {
  collections: VariableCollection[]
  variables: Variable[]
  getVariableById(id: string): Promise<Variable | null>
}

export interface IModeContext {
  source: IVariableSource
  collectionsById: Map<string, VariableCollection>
}
