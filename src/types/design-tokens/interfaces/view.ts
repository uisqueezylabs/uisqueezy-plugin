/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** A variable value as the plugin screens show it. */
export type DesignTokenValueView =
  | { kind: 'color'; text: string; css: string }
  | { kind: 'number' | 'string' | 'boolean'; text: string }
  | {
      kind: 'alias'
      text: string
      css?: string
      /** Token the alias points to. */
      aliasTokenId: string
      /** The target is not in the project any more. */
      broken?: boolean
    }
  | { kind: 'empty'; text: string }

/** `new`: not in this Figma file yet. `changed`: changed in UISqueezy since the last sync. */
export type DesignTokenSyncState = 'new' | 'changed' | 'unchanged'

export type DesignTokenStyleGroup = 'typography' | 'shadows' | 'blurs'

export type DesignTokenVariableType = 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN'

export interface IDesignTokenVariableView {
  tokenId: string
  collectionId: string
  name: string
  type: DesignTokenVariableType
  description: string
  scopes: string[]
  /** UISqueezy tags (z-index, breakpoint): they decide the token pages like in the client. */
  tags: string[]
  syncState: DesignTokenSyncState
  /** Design tokens mode id → value. */
  values: Record<string, DesignTokenValueView>
  /** The value as written in UISqueezy when it differs from the Figma one (1.5rem → 24). */
  originalValue?: string
}

export interface IDesignTokenCollectionView {
  id: string
  name: string
  hiddenFromPublishing: boolean
  linked: boolean
  modes: Array<{ id: string; name: string }>
  variables: IDesignTokenVariableView[]
}

export interface IDesignTokenStyleView {
  styleId: string
  kind: 'TEXT' | 'EFFECT'
  /** Page of the style: effect styles with only shadows are Shadows, the rest Blurs (same rule as the client). */
  group: DesignTokenStyleGroup
  name: string
  description: string
  syncState: DesignTokenSyncState
  /** One line summary: "Inter Semi Bold · 32 / 120%" or "Drop shadow 0 4 6 -1". */
  summary: string
  /** CSS for the preview: font for text styles, box-shadow / filter for effect styles. */
  preview: Record<string, string>
}

/** The design tokens of a migrated project, built from the push manifest v3. */
/** Where the design tokens screens read from: the open Figma file (no sign-in) or a linked UISqueezy project. */
export type DesignTokenSource = 'figma' | 'uisqueezy'

export interface IDesignTokensView {
  projectId: string
  source: DesignTokenSource
  /** Name of the open Figma file (source `figma`). */
  fileName?: string
  generatedAt: string
  collections: IDesignTokenCollectionView[]
  textStyles: IDesignTokenStyleView[]
  effectStyles: IDesignTokenStyleView[]
  unsupported: Array<{ name: string; message: string }>
  /** Variables and styles deleted in UISqueezy and still linked in this file. */
  deletedInUISqueezy: number
  variableCount: number
  styleCount: number
}

/** Token the design tokens screen opens on: its collection, with the search set to its name. */
export interface IDesignTokenFocus {
  collectionId: string
  name: string
}
