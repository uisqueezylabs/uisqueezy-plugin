/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

export type VariableAlias = { type: 'VARIABLE_ALIAS'; id: string }

/** Turns a resolved Figma value into the string the payload uses for this variable (`value` / `hex`). */
export type ValueFormatter = (raw: VariableValue) => string | null
