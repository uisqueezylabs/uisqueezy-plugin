/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { env } from '../../env'
import type { IUISize } from '../interfaces/ui-size'

/**
 * Persists and clamps the plugin iframe size in `figma.clientStorage`.
 */
export class UiSizeStore {
  private readonly storageKey = `${env.storageKey}:ui-size`

  normalize(size: Partial<IUISize> | null | undefined): IUISize {
    return {
      width: UiSizeStore.clamp(size?.width || env.pluginWidth, env.pluginMinWidth, env.pluginMaxWidth),
      height: UiSizeStore.clamp(size?.height || env.pluginHeight, env.pluginMinHeight, env.pluginMaxHeight),
    }
  }

  async load(): Promise<IUISize> {
    const size = await figma.clientStorage.getAsync(this.storageKey).catch(() => null)
    return this.normalize(size)
  }

  async save(size: IUISize): Promise<void> {
    await figma.clientStorage.setAsync(this.storageKey, this.normalize(size)).catch(() => undefined)
  }

  private static clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, Math.round(value)))
  }
}

export const uiSizeStore = new UiSizeStore()
