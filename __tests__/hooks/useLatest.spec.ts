/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useLatest } from '@/hooks/useLatest'

describe('useLatest', () => {
  it('keeps the same ref and points it at the latest value', () => {
    const { result, rerender } = renderHook(({ value }) => useLatest(value), { initialProps: { value: 1 } })
    const firstRef = result.current

    rerender({ value: 2 })

    expect(result.current).toBe(firstRef)
    expect(result.current.current).toBe(2)
  })
})
