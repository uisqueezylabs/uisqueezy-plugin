/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IPushStyleApi } from '../interfaces/style-api'

/** IPushStyleApi over the Figma plugin API. */
export class FigmaStylesGateway implements IPushStyleApi {
  getLocalTextStyles(): Promise<TextStyle[]> {
    return figma.getLocalTextStylesAsync()
  }

  getLocalEffectStyles(): Promise<EffectStyle[]> {
    return figma.getLocalEffectStylesAsync()
  }

  createTextStyle(): TextStyle {
    return figma.createTextStyle()
  }

  createEffectStyle(): EffectStyle {
    return figma.createEffectStyle()
  }

  loadFont(font: FontName): Promise<void> {
    return figma.loadFontAsync(font)
  }

  bindEffect(effect: Effect, field: VariableBindableEffectField, variable: Variable | null): Effect {
    return figma.variables.setBoundVariableForEffect(effect, field, variable)
  }
}
