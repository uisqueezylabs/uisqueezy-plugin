/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { renderHook } from '@testing-library/react'
import { sendToUI } from '@tests/helpers/fake-plugin-ui'
import { describe, expect, it, vi } from 'vitest'
import { usePluginMessage } from '@/hooks/usePluginMessage'
import type { UIMessage } from '@/types'

const progress: UIMessage = { type: 'progress', message: 'Working' }

describe('usePluginMessage', () => {
  it('calls the latest handler without re-subscribing', () => {
    const first = vi.fn()
    const second = vi.fn()
    const addListener = vi.spyOn(window, 'addEventListener')
    const { rerender } = renderHook(({ handler }) => usePluginMessage(handler), { initialProps: { handler: first } })

    rerender({ handler: second })
    sendToUI(progress)

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith(progress)
    expect(addListener.mock.calls.filter(([type]) => type === 'message')).toHaveLength(1)
  })

  it('ignores window messages that are not from the plugin', () => {
    const handler = vi.fn()
    renderHook(() => usePluginMessage(handler))

    window.dispatchEvent(new MessageEvent('message', { data: { other: true } }))

    expect(handler).not.toHaveBeenCalled()
  })

  it('stops listening after unmount', () => {
    const handler = vi.fn()
    const { unmount } = renderHook(() => usePluginMessage(handler))

    unmount()
    sendToUI(progress)

    expect(handler).not.toHaveBeenCalled()
  })
})
