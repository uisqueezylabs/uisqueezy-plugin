/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it, vi } from 'vitest'
import { PluginBridge } from '@/utils/messaging/plugin.bridge'

describe('PluginBridge.post', () => {
  it('wraps the message in pluginMessage for the Figma sandbox', () => {
    const postMessage = vi.fn()
    vi.stubGlobal('parent', { postMessage })

    PluginBridge.post({ type: 'pull', projectId: 'p1' })

    expect(postMessage).toHaveBeenCalledWith({ pluginMessage: { type: 'pull', projectId: 'p1' } }, '*')
    vi.unstubAllGlobals()
  })
})
