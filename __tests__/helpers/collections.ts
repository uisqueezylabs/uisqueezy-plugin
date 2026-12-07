/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaCollectionToken, IFigmaVariableCollectionDetail } from '@/types'

export function collectionToken(overrides: Partial<IFigmaCollectionToken> = {}): IFigmaCollectionToken {
  return {
    id: 'token-1',
    figmaVariableId: null,
    module: 'color',
    name: 'token',
    tokenName: 'token',
    value: null,
    resolvedType: null,
    scopes: [],
    figmaVariableName: null,
    sourceModeId: null,
    alias: {},
    linkedToken: {},
    metadata: {},
    group: '',
    unit: '',
    description: '',
    ...overrides,
  }
}

export function collectionDetail(
  customTokens: IFigmaCollectionToken[],
  overrides: Partial<IFigmaVariableCollectionDetail> = {},
): IFigmaVariableCollectionDetail {
  return {
    id: 'collection-1',
    figmaCollectionId: 'figma-1',
    name: 'Brand',
    tokenCount: customTokens.length,
    variableCount: customTokens.length,
    defaultModeId: null,
    modes: [],
    lastPulledAt: null,
    metadata: {},
    customTokens,
    ...overrides,
  }
}
