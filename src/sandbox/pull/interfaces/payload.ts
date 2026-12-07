/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type {
  FIGMA_PULL_SCHEMA_VERSION,
  IFigmaPullCollection,
  IFigmaPullPayload,
  IPullColorEntry,
  IPullVariableItem,
} from '@contract'

/** Identical to `@contract` {@link IPullColorEntry}; kept as a local alias for call sites. */
export type IColorEntry = IPullColorEntry

export type FigmaCollectionTokenModule =
  | 'color'
  | 'typography'
  | 'spacing'
  | 'size'
  | 'radii'
  | 'shadow'
  | 'breakpoint'
  | 'zIndex'

export interface IFigmaCollectionVariablePayload {
  id: string
  figmaVariableId: string
  name: string
  value: string | null
  module: FigmaCollectionTokenModule
  resolvedType: VariableResolvedDataType
  scopes: VariableScope[]
  modeId: string
  alias?: Record<string, unknown> | null
  linkedToken?: Record<string, unknown> | null
  metadata?: Record<string, unknown> | null
}

export interface IFigmaCollectionPayload {
  id: string
  figmaCollectionId: string
  name: string
  defaultModeId: string
  modes: Array<{ id: string; name: string }>
  variables: IFigmaCollectionVariablePayload[]
  metadata?: Record<string, unknown> | null
}

/**
 * Collected pull body. Same fields as `@contract` {@link IFigmaPullPayload}, with required
 * schema/collections filled by {@link PullService} (font families stay plain strings here).
 */
export interface IPullPayload extends Omit<IFigmaPullPayload, 'typography' | 'figmaCollections'> {
  schemaVersion: typeof FIGMA_PULL_SCHEMA_VERSION
  collections: IFigmaPullCollection[]
  figmaCollections: IFigmaCollectionPayload[]
  colorGroups: Record<string, IColorEntry[]>
  typography: {
    fontFamilyBody: string
    fontFamilyHeading: string
    base: IPullVariableItem[]
    fontSizeHeading: IPullVariableItem[]
    fontSizeBody: IPullVariableItem[]
    letterSpacing: IPullVariableItem[]
    lineHeight: IPullVariableItem[]
    fontWeight: IPullVariableItem[]
    fontFamilyList: IPullVariableItem[]
    paragraphSpacing: IPullVariableItem[]
    customTokens: IPullVariableItem[]
  } | null
}
