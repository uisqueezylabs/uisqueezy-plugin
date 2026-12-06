// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { PluginMessage } from '@/app/types'

/** Sends a message from the UI iframe to the plugin sandbox (`src/code.ts`). */
export function postToPlugin(message: PluginMessage): void {
  parent.postMessage({ pluginMessage: message }, '*')
}
