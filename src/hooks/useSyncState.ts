/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect, useRef, useState } from 'react'
import type { IPullReportSummary, IPushReview, IPushSummary } from '@/shared'
import type { StatusType, SyncStage } from '@/types'
import { formatSyncTime } from '@/utils'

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
  const [progress, setProgress] = useState<{ message: string; stage: SyncStage | null; startedAt: number } | null>(null)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => () => clearTimeout(resetTimerRef.current), [])

  const setStatus = (next: StatusType) => {
    clearTimeout(resetTimerRef.current)
    setStatusState(next)
    if (next === 'pulling' || next === 'syncing')
      setProgress((prev) => prev ?? { message: '', stage: null, startedAt: Date.now() })
    else setProgress(null)
  }

  const applyProgress = (message: string, stage: SyncStage | null) =>
    setProgress((prev) => ({ message, stage: stage ?? prev?.stage ?? null, startedAt: prev?.startedAt ?? Date.now() }))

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
    progress,
    applyProgress,
    markSynced,
    clearOutcome,
  }
}
