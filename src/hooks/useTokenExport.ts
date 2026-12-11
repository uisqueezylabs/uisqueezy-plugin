/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useRef, useState } from 'react'
import { ExportFiles } from '@/shared'
import type { ExportFormatId, IConfig, IExportModeAxis, IExportOptions, IExportResult } from '@/types'
import { FileDownload, postToPlugin, ZipArchive } from '@/utils'

type TokenExportStatus = 'idle' | 'loading' | 'success' | 'error'

type ExportBundleStatus = 'idle' | 'loading' | 'error'

type ExportStage = 'configure' | 'result'

const DEFAULT_BUNDLE: ExportFormatId[] = ['css', 'tailwind', 'ts', 'dtcg']

const DEFAULT_OPTIONS: IExportOptions = { format: 'css', modes: null, resetDefaults: false, packageName: '' }

/** Export screen state: mode axes, the chosen options and, once generated, the file UISqueezy rendered for them. */
export function useTokenExport(config: IConfig) {
  const [axes, setAxes] = useState<IExportModeAxis[] | null>(null)
  const [options, setOptions] = useState<IExportOptions>(DEFAULT_OPTIONS)
  const [result, setResult] = useState<IExportResult | null>(null)
  const [status, setStatus] = useState<TokenExportStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [stale, setStale] = useState(true)
  const [stage, setStage] = useState<ExportStage>('configure')
  const requestIdRef = useRef(0)
  const [bundleFormats, setBundleFormats] = useState<ExportFormatId[]>(DEFAULT_BUNDLE)
  const [bundleStatus, setBundleStatus] = useState<ExportBundleStatus>('idle')
  const [bundleError, setBundleError] = useState<string | null>(null)
  const bundleRequestRef = useRef(0)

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
    setStale(false)
  }

  const update = (patch: Partial<IExportOptions>) => setOptions((prev) => ({ ...prev, ...patch }))

  const generate = () => {
    setStage('result')
    run(options)
  }

  const back = () => {
    requestIdRef.current += 1
    setStage('configure')
    setStatus('idle')
  }

  const applyModes = (next: IExportModeAxis[], savedBundle: ExportFormatId[] | null = null) => {
    setAxes(next)
    if (savedBundle?.length) setBundleFormats(savedBundle)
  }

  const downloadBundle = (formats: ExportFormatId[]) => {
    if (!config.session || !config.projectId || !formats.length) return
    bundleRequestRef.current += 1
    setBundleFormats(formats)
    setBundleStatus('loading')
    setBundleError(null)
    postToPlugin({
      type: 'run-export-bundle',
      projectId: config.projectId,
      requestId: bundleRequestRef.current,
      options,
      formats,
    })
  }

  const applyBundleSuccess = (requestId: number, results: IExportResult[]) => {
    if (requestId !== bundleRequestRef.current) return
    FileDownload.save(
      ExportFiles.bundleName(config.projectName),
      ZipArchive.build(ExportFiles.bundle(results, config.projectName)),
    )
    setBundleStatus('idle')
  }

  const applyBundleError = (requestId: number, message: string) => {
    if (requestId !== bundleRequestRef.current) return
    setBundleStatus('error')
    setBundleError(message)
  }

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

  /** Tokens changed (sync or pull): back to the settings, the next export is generated again. */
  const invalidate = () => {
    requestIdRef.current += 1
    setStale(true)
    setAxes(null)
    setResult(null)
    setStatus('idle')
    setStage('configure')
  }

  const reset = () => {
    requestIdRef.current += 1
    bundleRequestRef.current += 1
    setBundleFormats(DEFAULT_BUNDLE)
    setBundleStatus('idle')
    setBundleError(null)
    setAxes(null)
    setOptions(DEFAULT_OPTIONS)
    setResult(null)
    setStatus('idle')
    setError(null)
    setStale(true)
    setStage('configure')
  }

  return {
    axes,
    options,
    result,
    status,
    error,
    stale,
    stage,
    open,
    update,
    generate,
    back,
    retry: () => run(options),
    bundleFormats,
    bundleStatus,
    bundleError,
    downloadBundle,
    applyBundleSuccess,
    applyBundleError,
    applyModes,
    applySuccess,
    applyError,
    invalidate,
    reset,
  }
}
