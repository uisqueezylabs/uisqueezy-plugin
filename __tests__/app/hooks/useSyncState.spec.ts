// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { IPullReportSummary } from '@/app/plugin/pull-report'
import type { IPushSummary } from '@/app/plugin/push/push'
import type { IPushReview } from '@/app/plugin/push/review'
import { useSyncState } from '@/app/hooks/useSyncState'

describe('useSyncState', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('returns to idle after a flashed status', () => {
    const { result } = renderHook(() => useSyncState())

    act(() => result.current.flashStatus('pull-success', 3000))
    expect(result.current.status).toBe('pull-success')

    act(() => vi.advanceTimersByTime(3000))
    expect(result.current.status).toBe('idle')
  })

  it('does not reset a status set after the flash', () => {
    const { result } = renderHook(() => useSyncState())

    act(() => result.current.flashStatus('pull-success', 3000))
    act(() => result.current.setStatus('syncing'))
    act(() => vi.advanceTimersByTime(3000))

    expect(result.current.status).toBe('syncing')
  })

  it('clears the pull report, push summary and review together', () => {
    const { result } = renderHook(() => useSyncState())
    act(() => {
      result.current.setPullReport({} as IPullReportSummary)
      result.current.setPushSummary({} as IPushSummary)
      result.current.setPushReview({} as IPushReview)
    })

    act(() => result.current.clearOutcome())

    expect(result.current.pullReport).toBeNull()
    expect(result.current.pushSummary).toBeNull()
    expect(result.current.pushReview).toBeNull()
  })

  it('records the last sync time', () => {
    const { result } = renderHook(() => useSyncState())

    act(() => result.current.markSynced())

    expect(result.current.lastSynced).toMatch(/^Today at \d{2}:\d{2}$/)
  })
})
