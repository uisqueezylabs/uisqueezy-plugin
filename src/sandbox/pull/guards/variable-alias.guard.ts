/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { VariableAlias } from '../interfaces'

/**
 * Type guard for Figma VARIABLE_ALIAS values.
 */
export class VariableAliasGuard {
  static isAlias(value: unknown): value is VariableAlias {
    return typeof value === 'object' && value !== null && (value as { type?: unknown }).type === 'VARIABLE_ALIAS'
  }
}
