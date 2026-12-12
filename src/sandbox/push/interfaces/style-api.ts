/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

/** The Figma style calls push v3 makes; a fake implements it in tests. */
export interface IPushStyleApi {
  getLocalTextStyles(): Promise<TextStyle[]>
  getLocalEffectStyles(): Promise<EffectStyle[]>
  createTextStyle(): TextStyle
  createEffectStyle(): EffectStyle
  loadFont(font: FontName): Promise<void>
  bindEffect(effect: Effect, field: VariableBindableEffectField, variable: Variable | null): Effect
}
