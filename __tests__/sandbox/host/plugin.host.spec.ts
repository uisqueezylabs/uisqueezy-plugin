/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PluginHost } from '@sandbox/host/plugin.host'
import { PluginMessageRouter } from '@sandbox/host/routers/plugin-message.router'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@sandbox/host/messengers', () => ({ uiMessenger: { send: vi.fn() } }))

/** A Figma stub whose client storage answers only when `release` is called (init still running). */
function stubFigma() {
  let release: () => void = () => undefined
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  const ui: { onmessage?: (msg: unknown) => void } = {}
  vi.stubGlobal('__html__', '<html></html>')
  vi.stubGlobal('figma', {
    showUI: vi.fn(),
    ui,
    command: '',
    root: { name: 'Test file', getPluginData: () => '', setPluginData: () => undefined },
    clientStorage: {
      getAsync: vi.fn(async (key: string) => {
        if (!key.endsWith(':ui-size')) await gate
        return undefined
      }),
      setAsync: vi.fn(async () => undefined),
      deleteAsync: vi.fn(async () => undefined),
    },
  })
  return { ui, release }
}

describe('PluginHost', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('keeps the messages the UI sends while init is still running, and handles them after it', async () => {
    const handle = vi.spyOn(PluginMessageRouter.prototype, 'handle').mockResolvedValue(undefined)
    const { ui, release } = stubFigma()

    const started = new PluginHost().start()
    await vi.waitFor(() => expect(ui.onmessage).toBeTypeOf('function'))

    const msg = { type: 'fetch-design-tokens', projectId: 'p1', source: 'uisqueezy' }
    ui.onmessage?.(msg)
    await Promise.resolve()
    expect(handle).not.toHaveBeenCalled()

    release()
    await started
    await vi.waitFor(() => expect(handle).toHaveBeenCalledWith(msg))
  })

  it('reads the open file right away, without waiting for init (which may wait for the network)', async () => {
    const handle = vi.spyOn(PluginMessageRouter.prototype, 'handle').mockResolvedValue(undefined)
    const { ui, release } = stubFigma()

    const started = new PluginHost().start()
    await vi.waitFor(() => expect(ui.onmessage).toBeTypeOf('function'))

    const msg = { type: 'fetch-design-tokens', projectId: '__figma_file__', source: 'figma' }
    ui.onmessage?.(msg)
    expect(handle).toHaveBeenCalledWith(msg)

    release()
    await started
  })
})
