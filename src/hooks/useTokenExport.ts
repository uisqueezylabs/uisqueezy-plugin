/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useRef, useState } from 'react'
import { designTokenSourceOf } from '@/hooks/useDesignTokens'
import { ExportFiles, ExportFormats } from '@/shared'
import { LocalExporter } from '@/shared/export/local'
import type {
  ExportFormatId,
  IConfig,
  IExportModeAxis,
  IExportOptions,
  IExportResult,
  ILocalExportSourceMessage,
  LocalExportPurpose,
} from '@/types'
import { FileDownload, postToPlugin, ZipArchive } from '@/utils'

type TokenExportStatus = 'idle' | 'loading' | 'success' | 'error'

type ExportBundleStatus = 'idle' | 'loading' | 'error'

type ExportStage = 'configure' | 'result'

const DEFAULT_BUNDLE: ExportFormatId[] = ['css', 'tailwind', 'ts', 'dtcg']

const DEFAULT_OPTIONS: IExportOptions = { format: 'css', modes: null, resetDefaults: false, packageName: '' }

/**
 * Export screen state: mode axes, the chosen options and, once generated, the file rendered for
 * them. A linked project renders on UISqueezy; without one (the open Figma file) the plugin
 * renders the same files itself, from the file's variables read again for every export.
 */
export function useTokenExport(config: IConfig) {
  const local = designTokenSourceOf(config) === 'figma'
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
  const localNameRef = useRef<string | null>(null)
  const localBundleRef = useRef<ExportFormatId[]>([])

  const fetchLocal = (requestId: number, purpose: LocalExportPurpose, formats?: ExportFormatId[]) =>
    postToPlugin({ type: 'fetch-local-export', requestId, purpose, ...(formats ? { formats } : {}) })

  const run = (next: IExportOptions) => {
    if (!local && (!config.session || !config.projectId)) return
    requestIdRef.current += 1
    setStatus('loading')
    setError(null)
    setStale(false)
    if (local) {
      fetchLocal(requestIdRef.current, 'export')
      return
    }
    postToPlugin({ type: 'run-export', projectId: config.projectId, requestId: requestIdRef.current, options: next })
  }

  const open = () => {
    if (local) {
      if (axes === null) fetchLocal(0, 'modes')
      setStale(false)
      return
    }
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
    if (!formats.length || (!local && (!config.session || !config.projectId))) return
    bundleRequestRef.current += 1
    setBundleFormats(formats)
    setBundleStatus('loading')
    setBundleError(null)
    if (local) {
      localBundleRef.current = formats
      fetchLocal(bundleRequestRef.current, 'bundle', formats)
      return
    }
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
    const name = local ? (localNameRef.current ?? undefined) : config.projectName
    FileDownload.save(ExportFiles.bundleName(name), ZipArchive.build(ExportFiles.bundle(results)))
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

  /** The open file, read for a local export: its modes, then the file or the ZIP that was asked for. */
  const applyLocalSource = (msg: ILocalExportSourceMessage) => {
    localNameRef.current = msg.fileName
    const isCurrent =
      msg.purpose === 'modes' ||
      (msg.purpose === 'export' ? msg.requestId === requestIdRef.current : msg.requestId === bundleRequestRef.current)
    if (!isCurrent) return
    try {
      const exporter = new LocalExporter(msg.payload, { name: msg.fileName })
      applyModes(exporter.axes(), axes === null ? msg.bundleFormats : null)
      if (msg.purpose === 'export') applySuccess(msg.requestId, exporter.export(options))
      if (msg.purpose === 'bundle')
        applyBundleSuccess(
          msg.requestId,
          exporter.bundle(
            options,
            localBundleRef.current,
            ExportFormats.all.map((format) => format.id),
          ),
        )
    } catch (err: unknown) {
      applyLocalError(msg.purpose, msg.requestId, err instanceof Error ? err.message : String(err))
    }
  }

  const applyLocalError = (purpose: LocalExportPurpose, requestId: number, message: string) => {
    if (purpose === 'modes') applyError(null, message)
    else if (purpose === 'export') applyError(requestId, message)
    else applyBundleError(requestId, message)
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
    applyLocalSource,
    applyLocalError,
    invalidate,
    reset,
  }
}
