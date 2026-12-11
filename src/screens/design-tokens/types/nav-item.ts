/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export type DesignTokensSection =
  | { kind: 'collection'; collectionId: string }
  | { kind: 'text-styles' }
  | { kind: 'effect-styles' }

export interface IDesignTokensNavItem {
  key: string
  label: string
  count: number
  section: DesignTokensSection
  /** Shown under the label: "2 modes", "Not in this file yet". */
  hint?: string
}
