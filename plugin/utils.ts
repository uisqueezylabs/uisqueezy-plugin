/// <reference types="@figma/plugin-typings" />

import type { UIMessage } from '@/types'

export function sendToUI(msg: UIMessage): void {
  figma.ui.postMessage(msg)
}
