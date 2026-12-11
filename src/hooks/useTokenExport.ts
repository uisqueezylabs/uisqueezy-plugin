/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useRef, useState } from 'react'
import type { IConfig, IExportModeAxis, IExportOptions, IExportResult } from '@/types'
import { postToPlugin } from '@/utils'

type TokenExportStatus = 'idle' | 'loading' | 'success' | 'error'

const DEFAULT_OPTIONS: IExportOptions = { format: 'css', modes: null, resetDefaults: false, packageName: '' }

/** Export screen state: mode axes, the chosen options and the file UISqueezy rendered for them. */
export function useTokenExport(config: IConfig) {
  const [axes, setAxes] = useState<IExportModeAxis[] | null>(null)
  const [options, setOptions] = useState<IExportOptions>(DEFAULT_OPTIONS)
  const [result, setResult] = useState<IExportResult | null>(null)
  const [status, setStatus] = useState<TokenExportStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [stale, setStale] = useState(true)
  const requestIdRef = useRef(0)

  const run = (next: IExportOptions) => {
    if (!config.session || !config.projectId) return
    requestIdRef.current += 1
    setStatus('loading')
    setError(null)
    setStale(false)
    postToPlugin({ type: 'run-export', projectId: config.projectId, requestId: requestIdRef.current, options: next })
  }

  const open = () => {
    if (!config.session || !config.projectId) return
    if (axes === null) postToPlugin({ type: 'fetch-export-modes', projectId: config.projectId })
    if (stale || status === 'error') run(options)
  }

  const update = (patch: Partial<IExportOptions>) => {
    const next = { ...options, ...patch }
    setOptions(next)
    run(next)
  }

  const applyModes = (next: IExportModeAxis[]) => setAxes(next)

  const applySuccess = (requestId: number, next: IExportResult) => {
    if (requestId !== requestIdRef.current) return
    setResult(next)
    setStatus('success')
  }

  const applyError = (requestId: number | null, message: string) => {
    if (requestId === null) {
      setAxes((prev) => prev ?? [])
      return
    }
    if (requestId !== requestIdRef.current) return
    setStatus('error')
    setError(message)
  }

  /** Tokens changed (sync or pull): the next visit renders the file again. */
  const invalidate = () => {
    setStale(true)
    setAxes(null)
  }

  const reset = () => {
    requestIdRef.current += 1
    setAxes(null)
    setOptions(DEFAULT_OPTIONS)
    setResult(null)
    setStatus('idle')
    setError(null)
    setStale(true)
  }

  return {
    axes,
    options,
    result,
    status,
    error,
    stale,
    open,
    update,
    retry: () => run(options),
    applyModes,
    applySuccess,
    applyError,
    invalidate,
    reset,
  }
}
