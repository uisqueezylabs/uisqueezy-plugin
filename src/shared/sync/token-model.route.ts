/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPluginCapabilities } from '@/types'

export type FigmaSyncVersion = 2 | 3

export const DESIGN_TOKENS_SYNC_UNAVAILABLE_MESSAGE =
  'This project uses the new UISqueezy design tokens model. Syncing it with Figma needs a newer version of the plugin.'

/** Picks the Figma sync contract (v2 or v3) from the project's token model. */
export class TokenModelRoute {
  static usesDesignTokens(caps: IPluginCapabilities | null | undefined): boolean {
    return caps?.tokenModel === 'design-tokens'
  }

  static syncVersion(caps: IPluginCapabilities | null | undefined): FigmaSyncVersion {
    return TokenModelRoute.usesDesignTokens(caps) ? 3 : 2
  }
}
