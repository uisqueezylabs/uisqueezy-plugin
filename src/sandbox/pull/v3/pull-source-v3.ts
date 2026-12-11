/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

/** What pull v3 reads from the file: local collections, variables and styles. */
export interface IPullSourceV3 {
  collections: VariableCollection[]
  variables: Variable[]
  textStyles: TextStyle[]
  effectStyles: EffectStyle[]
  getVariableById(id: string): Promise<Variable | null>
}

export class FigmaPullSourceV3 {
  static async load(): Promise<IPullSourceV3> {
    const [collections, variables, textStyles, effectStyles] = await Promise.all([
      figma.variables.getLocalVariableCollectionsAsync(),
      figma.variables.getLocalVariablesAsync(),
      figma.getLocalTextStylesAsync(),
      figma.getLocalEffectStylesAsync(),
    ])
    return {
      collections,
      variables,
      textStyles,
      effectStyles,
      getVariableById: (id) => figma.variables.getVariableByIdAsync(id),
    }
  }
}
