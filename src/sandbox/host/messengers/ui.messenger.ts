/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { UIMessage } from '@/types'

/**
 * Posts typed messages from the Figma sandbox to the UI iframe.
 */
export class UiMessenger {
  send(message: UIMessage): void {
    figma.ui.postMessage(message)
  }
}

export const uiMessenger = new UiMessenger()
