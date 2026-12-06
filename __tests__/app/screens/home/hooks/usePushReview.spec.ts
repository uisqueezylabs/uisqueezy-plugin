// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { IPushReview } from '@/app/plugin/push/review'
import { usePushReview } from '@/app/screens/home/hooks/usePushReview'
import { pushReview } from '@tests/helpers/push'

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
