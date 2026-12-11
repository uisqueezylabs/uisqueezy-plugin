/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { PLUGIN_DATA_KEYS } from '../../figma'
import type { IPullSourceV3 } from './pull-source-v3'

/**
 * Stores the UISqueezy ids the pull answered with on the Figma variables and styles, so the next
 * pull and push recognise them even after a rename.
 */
export class PullLinksWriter {
  static write(
    source: IPullSourceV3,
    tokenIds: Record<string, string> | undefined,
    styleIds: Record<string, string> | undefined,
  ): { variables: number; styles: number } {
    let variables = 0
    let styles = 0
    const variablesById = new Map(source.variables.map((variable) => [variable.id, variable]))
    for (const [figmaId, tokenId] of Object.entries(tokenIds ?? {})) {
      const variable = variablesById.get(figmaId)
      if (!variable || !tokenId || variable.getPluginData(PLUGIN_DATA_KEYS.tokenId) === tokenId) continue
      variable.setPluginData(PLUGIN_DATA_KEYS.tokenId, tokenId)
      variables++
    }
    const stylesById = new Map<string, BaseStyle>(
      [...source.textStyles, ...source.effectStyles].map((style) => [style.id, style]),
    )
    for (const [figmaId, styleId] of Object.entries(styleIds ?? {})) {
      const style = stylesById.get(figmaId)
      if (!style || !styleId || style.getPluginData(PLUGIN_DATA_KEYS.styleId) === styleId) continue
      style.setPluginData(PLUGIN_DATA_KEYS.styleId, styleId)
      styles++
    }
    return { variables, styles }
  }
}
