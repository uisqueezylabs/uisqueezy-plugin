/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect, useState } from 'react'
import { FIGMA_FILE_SOURCE_ID, TokenModelRoute } from '@/shared'
import type { DesignTokenSource, IConfig, IDesignTokensView } from '@/types'
import { postToPlugin } from '@/utils'

type DesignTokensStatus = 'idle' | 'loading' | 'success' | 'error'

/**
 * Where the design tokens screens read from: a linked project on the design tokens model reads
 * UISqueezy, a linked legacy project keeps the legacy screens (null), anything else reads the open
 * Figma file, so the plugin works without signing in.
 */
export function designTokenSourceOf(config: IConfig): DesignTokenSource | null {
  if (!config.session || !config.projectId) return 'figma'
  return TokenModelRoute.usesDesignTokens(config.capabilities) ? 'uisqueezy' : null
}

/** Design tokens for the screens (UISqueezy manifest v3 or the open Figma file), loaded on demand and kept until invalidated. */
export function useDesignTokens(config: IConfig) {
  const [view, setView] = useState<IDesignTokensView | null>(null)
  const [status, setStatus] = useState<DesignTokensStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [fetchedAt, setFetchedAt] = useState<number | null>(null)
  /** Variables read so far while the open file is read (large files take a few seconds). */
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const source = designTokenSourceOf(config)
  const enabled = source !== null
  /** The id answers carry: the project id, or `FIGMA_FILE_SOURCE_ID` for the open file. */
  const key = source === 'figma' ? FIGMA_FILE_SOURCE_ID : config.projectId

  /** `quiet`: read again behind the current view (no loader), for the open file after navigating. */
  const load = (options: { force?: boolean; quiet?: boolean } = {}) => {
    if (!source || !key) return
    if (status === 'loading') return
    if (!options.force && status === 'success' && view?.projectId === key) return
    if (options.quiet && status === 'success' && view?.projectId === key) {
      postToPlugin({ type: 'fetch-design-tokens', projectId: key, source })
      return
    }
    setStatus('loading')
    setError(null)
    postToPlugin({ type: 'fetch-design-tokens', projectId: key, source })
  }

  // The open file has no "linked" moment: read it as soon as it is the source (counts on Home and the sidebar).
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the source changes only
  useEffect(() => {
    if (source !== 'figma') return
    setView(null)
    setStatus('loading')
    setError(null)
    postToPlugin({ type: 'fetch-design-tokens', projectId: FIGMA_FILE_SOURCE_ID, source })
  }, [source])

  const applyProgress = (done: number, total: number) => {
    if (source === 'figma') setProgress({ done, total })
  }

  const applySuccess = (next: IDesignTokensView) => {
    setProgress(null)
    setView(next)
    setStatus('success')
    setFetchedAt(Date.now())
  }

  const applyError = (message: string) => {
    setProgress(null)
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
    if (source !== 'uisqueezy' || !config.projectId) return
    postToPlugin({ type: 'renew-file-identity', projectId: config.projectId })
    invalidate()
  }

  return {
    enabled,
    source,
    key,
    view,
    status,
    error,
    fetchedAt,
    count: view ? view.variableCount + view.styleCount : 0,
    progress: status === 'loading' ? progress : null,
    load,
    applyProgress,
    applySuccess,
    applyError,
    invalidate,
    reset,
    renewFileIdentity,
  }
}
