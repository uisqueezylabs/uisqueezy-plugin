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
      getVariableById: FigmaPullSourceV3.lookup(variables, (id) => figma.variables.getVariableByIdAsync(id)),
    }
  }

  /**
   * Variable lookup for alias targets: local variables from the list already read, others (library
   * variables) asked once each. A large file (1000+ variables, most of them aliases) otherwise makes
   * thousands of round trips to Figma and the screens wait for minutes.
   */
  static lookup(
    variables: readonly Variable[],
    fetch: (id: string) => Promise<Variable | null>,
  ): (id: string) => Promise<Variable | null> {
    const local = new Map(variables.map((variable) => [variable.id, variable]))
    const remote = new Map<string, Promise<Variable | null>>()
    return (id) => {
      const found = local.get(id)
      if (found) return Promise.resolve(found)
      let pending = remote.get(id)
      if (!pending) {
        pending = fetch(id).catch(() => null)
        remote.set(id, pending)
      }
      return pending
    }
  }
}
