// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { useEffect, useRef, useState } from 'react'
import type { StatusType } from '@/app/types'
import type { IPullReportSummary } from '@/app/plugin/pull-report'
import type { IPushSummary } from '@/app/plugin/push/push'
import type { IPushReview } from '@/app/plugin/push/review'
import { formatSyncTime } from '@/app/utils/date'

/**
 * State of sync (UISqueezy → Figma) and pull (Figma → UISqueezy) runs shown on the Overview screen.
 * The pull report and push summary stay until dismissed or the next run; `pushReview` is a sync waiting for the user's decisions.
 * `setStatus` cancels a pending `flashStatus` reset, so a new run is not switched back to idle.
 */
export function useSyncState() {
  const [status, setStatusState] = useState<StatusType>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [pullReport, setPullReport] = useState<IPullReportSummary | null>(null)
  const [pushSummary, setPushSummary] = useState<IPushSummary | null>(null)
  const [pushReview, setPushReview] = useState<IPushReview | null>(null)
  const [lastSynced, setLastSynced] = useState<string | null>(null)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => () => clearTimeout(resetTimerRef.current), [])

  const setStatus = (next: StatusType) => {
    clearTimeout(resetTimerRef.current)
    setStatusState(next)
  }

  const flashStatus = (next: StatusType, durationMs: number) => {
    setStatus(next)
    resetTimerRef.current = setTimeout(() => setStatusState('idle'), durationMs)
  }

  const clearOutcome = () => {
    setPullReport(null)
    setPushSummary(null)
    setPushReview(null)
  }

  const markSynced = () => setLastSynced(formatSyncTime(new Date()))

  return {
    status,
    setStatus,
    flashStatus,
    errorMessage,
    setErrorMessage,
    pullReport,
    setPullReport,
    pushSummary,
    setPushSummary,
    pushReview,
    setPushReview,
    lastSynced,
    setLastSynced,
    markSynced,
    clearOutcome,
  }
}
