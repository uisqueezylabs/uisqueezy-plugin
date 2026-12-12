/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { DesignTokenVariableType } from './view'

/** A token value as the editor writes it: an own value, or a reference to another token. */
export type LocalTokenValue =
  | { kind: 'color'; text: string }
  | { kind: 'number'; text: string }
  | { kind: 'string'; text: string }
  | { kind: 'boolean'; value: boolean }
  | { kind: 'alias'; variableId: string }

/** A token being created or edited in the open Figma file. */
export interface ILocalTokenDraft {
  /** Missing for a new token. */
  variableId?: string
  collectionId: string
  name: string
  type: DesignTokenVariableType
  description: string
  /** Figma mode id → value. */
  values: Record<string, LocalTokenValue>
}

/** Fields the editor shows an error under: `name`, `description` or `value:<modeId>`. */
export type LocalTokenErrors = Partial<Record<string, string>>
