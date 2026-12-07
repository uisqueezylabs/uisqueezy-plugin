/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IPushFigmaApi } from '../interfaces'

/**
 * Live Figma Variables API adapter used by push/pull orchestration.
 */
export class FigmaVariablesGateway implements IPushFigmaApi {
  getLocalCollections(): Promise<VariableCollection[]> {
    return figma.variables.getLocalVariableCollectionsAsync()
  }

  getLocalVariables(): Promise<Variable[]> {
    return figma.variables.getLocalVariablesAsync()
  }

  getCollectionById(id: string): Promise<VariableCollection | null> {
    return figma.variables.getVariableCollectionByIdAsync(id)
  }

  getVariableById(id: string): Promise<Variable | null> {
    return figma.variables.getVariableByIdAsync(id)
  }

  createCollection(name: string): VariableCollection {
    return figma.variables.createVariableCollection(name)
  }

  createVariable(name: string, collection: VariableCollection, type: VariableResolvedDataType): Variable {
    return figma.variables.createVariable(name, collection, type)
  }

  createAlias(target: Variable): VariableAlias {
    return figma.variables.createVariableAlias(target)
  }
}

/** @deprecated Prefer `new FigmaVariablesGateway()`. */
export function figmaPushApi(): IPushFigmaApi {
  return new FigmaVariablesGateway()
}
