/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { PresetKey } from '@contract/v3'
import type { DesignTokenStyleGroup } from '@/types'

/** Tokens shows All tokens (pages by type, like the client); Collections shows one collection at a time. */
export type DesignTokensTab = 'all' | 'collections'

export type DesignTokensSection =
  | { kind: 'preset'; preset: PresetKey }
  | { kind: 'styles'; group: DesignTokenStyleGroup }
  | { kind: 'collection'; collectionId: string }

export interface IDesignTokensNavItem {
  key: string
  label: string
  count: number
  depth: number
  /** Missing on group headers (Dimensions, Strings): they only open and close their children. */
  section?: DesignTokensSection
  children?: IDesignTokensNavItem[]
  /** Shown under the label: "2 modes", "Not in this file yet". */
  hint?: string
}
