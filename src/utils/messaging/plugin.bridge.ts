// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { PluginMessage } from '@/types'

/** UI iframe → Figma sandbox channel (`src/code.ts` / `PluginHost`). */
export class PluginBridge {
  static post(message: PluginMessage): void {
    parent.postMessage({ pluginMessage: message }, '*')
  }
}
