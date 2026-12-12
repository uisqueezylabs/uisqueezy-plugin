/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useState } from 'react'
import { designTokenSourceOf } from '@/hooks/useDesignTokens'
import type { ISyncDiff } from '@/shared'
import type { IConfig } from '@/types'
import { postToPlugin } from '@/utils'

type SyncDiffStatus = 'idle' | 'loading' | 'success' | 'error'

/**
 * How the open file and its linked project differ (design tokens projects only), for Home. Read
 * on demand and kept until a pull, a sync or a project switch makes it stale.
 */
export function useSyncDiff(config: IConfig) {
  const [diff, setDiff] = useState<ISyncDiff | null>(null)
  const [status, setStatus] = useState<SyncDiffStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  /** The project the status is about: another project's answer does not count. */
  const [statusFor, setStatusFor] = useState<string | null>(null)
  const enabled = designTokenSourceOf(config) === 'uisqueezy'
  const projectId = config.projectId
  const current = statusFor === projectId ? status : 'idle'

  const load = () => {
    if (!enabled || !projectId || current === 'loading' || current === 'success') return
    setStatus('loading')
    setStatusFor(projectId)
    setError(null)
    postToPlugin({ type: 'fetch-sync-diff', projectId })
  }

  const applySuccess = (next: ISyncDiff) => {
    if (next.projectId !== projectId) return
    setDiff(next)
    setStatus('success')
  }

  const applyError = (forProjectId: string, message: string) => {
    if (forProjectId !== projectId) return
    setStatus('error')
    setError(message)
  }

  /** The file or the project changed: read again the next time Home shows it. */
  const invalidate = () => setStatus((prev) => (prev === 'loading' ? prev : 'idle'))

  const reset = () => {
    setDiff(null)
    setStatus('idle')
    setStatusFor(null)
    setError(null)
  }

  return {
    enabled,
    diff: diff?.projectId === projectId ? diff : null,
    status: current,
    error: current === 'error' ? error : null,
    load,
    applySuccess,
    applyError,
    invalidate,
    reset,
  }
}
