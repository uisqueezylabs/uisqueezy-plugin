/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { PluginMessage } from '@/types'

/** UI iframe → Figma sandbox channel (`src/code.ts` / `PluginHost`). */
export class PluginBridge {
  static post(message: PluginMessage): void {
    parent.postMessage({ pluginMessage: message }, '*')
  }
}
