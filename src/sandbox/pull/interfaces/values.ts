/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

export type VariableAlias = { type: 'VARIABLE_ALIAS'; id: string }

/** Turns a resolved Figma value into the string the payload uses for this variable (`value` / `hex`). */
export type ValueFormatter = (raw: VariableValue) => string | null
