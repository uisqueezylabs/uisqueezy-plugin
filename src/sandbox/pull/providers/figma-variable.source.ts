/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IVariableSource } from '../interfaces'

/**
 * Loads local Figma collections and variables for pull.
 */
export class FigmaVariableSource {
  static async load(): Promise<IVariableSource> {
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
}
