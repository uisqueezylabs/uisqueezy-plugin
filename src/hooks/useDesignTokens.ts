/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useState } from 'react'
import { TokenModelRoute } from '@/shared'
import type { IConfig, IDesignTokensView } from '@/types'
import { postToPlugin } from '@/utils'

type DesignTokensStatus = 'idle' | 'loading' | 'success' | 'error'

/** Design tokens of a migrated project (push manifest v3), loaded on demand and kept until invalidated. */
export function useDesignTokens(config: IConfig) {
  const [view, setView] = useState<IDesignTokensView | null>(null)
  const [status, setStatus] = useState<DesignTokensStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [fetchedAt, setFetchedAt] = useState<number | null>(null)
  const enabled = TokenModelRoute.usesDesignTokens(config.capabilities)

  const load = (options: { force?: boolean } = {}) => {
    if (!enabled || !config.session || !config.projectId) return
    if (status === 'loading') return
    if (!options.force && status === 'success' && view?.projectId === config.projectId) return
    setStatus('loading')
    setError(null)
    postToPlugin({ type: 'fetch-design-tokens', projectId: config.projectId })
  }

  const applySuccess = (next: IDesignTokensView) => {
    setView(next)
    setStatus('success')
    setFetchedAt(Date.now())
  }

  const applyError = (message: string) => {
    setStatus('error')
    setError(message)
  }

  const invalidate = () => {
    if (status === 'success') setStatus('idle')
  }

  const reset = () => {
    setView(null)
    setStatus('idle')
    setError(null)
    setFetchedAt(null)
  }

  const renewFileIdentity = () => {
    if (!config.projectId) return
    postToPlugin({ type: 'renew-file-identity', projectId: config.projectId })
    invalidate()
  }

  return {
    enabled,
    view,
    status,
    error,
    fetchedAt,
    count: view ? view.variableCount + view.styleCount : 0,
    load,
    applySuccess,
    applyError,
    invalidate,
    reset,
    renewFileIdentity,
  }
}
