/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { pushReview } from '@tests/helpers/push'
import { describe, expect, it, vi } from 'vitest'
import { usePushReview } from '@/screens/home/hooks/usePushReview'
import type { IPushReview } from '@/shared'

function setup(review: IPushReview = pushReview()) {
  const onApply = vi.fn()
  const hook = renderHook(() => usePushReview(review, onApply))
  return { onApply, ...hook }
}

describe('usePushReview', () => {
  it('keeps everything by default', () => {
    const { result, onApply } = setup()

    expect(result.current.summary).toBe('0 of 2 conflicts overwritten · 0 of 1 deleted')
    expect(result.current.blocked).toBe(false)

    act(() => result.current.apply())
    expect(onApply).toHaveBeenCalledWith({ overwriteTokenIds: [], deleteVariableIds: [], allowUnlinked: false })
  })

  it('applies the toggled conflicts and deletions', () => {
    const { result, onApply } = setup()

    act(() => {
      result.current.toggleOverwrite('t2')
      result.current.toggleRemove('v1')
    })
    act(() => result.current.apply())

    expect(onApply).toHaveBeenCalledWith({ overwriteTokenIds: ['t2'], deleteVariableIds: ['v1'], allowUnlinked: false })
  })

  it('selects and clears all conflicts', () => {
    const { result } = setup()

    act(() => result.current.setAllOverwrite(true))
    expect([...result.current.overwrite]).toEqual(['t1', 't2'])

    act(() => result.current.setAllOverwrite(false))
    expect(result.current.overwrite.size).toBe(0)
  })

  it('blocks a review that needs linking until unlinked syncing is allowed', () => {
    const { result } = setup(pushReview({ needsLinking: true }))

    expect(result.current.blocked).toBe(true)
    act(() => result.current.toggleAllowUnlinked())
    expect(result.current.blocked).toBe(false)
    expect(result.current.allowUnlinked).toBe(true)
  })
})
