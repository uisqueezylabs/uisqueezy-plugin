/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export interface IDesignTokensTreeGroupRow {
  kind: 'group'
  /** Path of the group ("Primitives/color/blue"), stable across searches. */
  key: string
  label: string
  depth: number
  /** Tokens under this group, at any depth. */
  count: number
  open: boolean
}

export interface IDesignTokensTreeLeafRow<T> {
  kind: 'leaf'
  key: string
  label: string
  depth: number
  item: T
}

export type DesignTokensTreeRow<T> = IDesignTokensTreeGroupRow | IDesignTokensTreeLeafRow<T>
