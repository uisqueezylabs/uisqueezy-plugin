/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { stubPluginBridge } from '@tests/helpers/fake-plugin-ui'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard'

describe('useCopyToClipboard', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('asks the plugin to copy and shows the value until the timeout', () => {
    const posted = stubPluginBridge()
    const { result } = renderHook(() => useCopyToClipboard(1000))

    act(() => result.current.copy('#fff'))

    expect(posted).toEqual([{ type: 'copy', text: '#fff' }])
    expect(result.current.copiedValue).toBe('#fff')

    act(() => vi.advanceTimersByTime(1000))
    expect(result.current.copiedValue).toBeNull()
  })

  it('restarts the timeout when a second value is copied', () => {
    stubPluginBridge()
    const { result } = renderHook(() => useCopyToClipboard(1000))

    act(() => result.current.copy('a'))
    act(() => vi.advanceTimersByTime(800))
    act(() => result.current.copy('b'))
    act(() => vi.advanceTimersByTime(800))

    expect(result.current.copiedValue).toBe('b')
  })
})
