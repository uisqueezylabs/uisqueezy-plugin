/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect, useMemo, useState } from 'react'
import { Loader } from '@/components/loader'
import { SignInPanel } from '@/components/sign-in-panel'
import {
  ExportBundleMenu,
  ExportCodeWindow,
  ExportFileExplorer,
  ExportFormatList,
  ExportOptions,
  ExportOutputSettings,
  ExportToolbar,
} from '@/screens/export/components'
import { ExportFile } from '@/screens/export/utils'
import { ExportFiles, ExportFormats } from '@/shared'
import type { ExportFormatId, IExportModeAxis, IExportOptions, IExportResult } from '@/types'

interface IExportScreenProps {
  projectName?: string
  isAuthenticated: boolean
  axes: IExportModeAxis[] | null
  options: IExportOptions
  result: IExportResult | null
  status: 'idle' | 'loading' | 'success' | 'error'
  error: string | null
  stale: boolean
  bundleFormats: ExportFormatId[]
  /** UISqueezy collections of a design tokens project; null on the legacy model. */
  collections: { id: string; name: string }[] | null
  bundleStatus: 'idle' | 'loading' | 'error'
  bundleError: string | null
  onSignIn: () => void
  onOpen: () => void
  onChange: (patch: Partial<IExportOptions>) => void
  onRetry: () => void
  onDownloadBundle: (formats: ExportFormatId[]) => void
}

/** Token files rendered by UISqueezy for every platform: pick a format, preview, copy or download. */
export function ExportScreen({
  projectName,
  isAuthenticated,
  axes,
  options,
  result,
  status,
  error,
  stale,
  bundleFormats,
  collections,
  bundleStatus,
  bundleError,
  onSignIn,
  onOpen,
  onChange,
  onRetry,
  onDownloadBundle,
}: IExportScreenProps) {
  useEffect(() => {
    if (isAuthenticated && stale) onOpen()
  }, [isAuthenticated, stale, onOpen])

  const format = ExportFormats.of(options.format)
  const current = result?.format === format.id ? result : null
  const loading = status === 'loading'
  const files = useMemo(() => (current ? ExportFiles.build(current, projectName) : []), [current, projectName])
  const [picked, setPicked] = useState({ format: format.id, key: 'main' })
  const activeKey = picked.format === format.id ? picked.key : 'main'
  const activeFile = files.find((file) => file.key === activeKey) ?? files[0]
  const downloads = files.filter((file) => file.role !== 'mode')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const hasSettings =
    ExportFormats.supportsColorFormat(format.id) || ExportFormats.supportsPrefix(format.id) || collections !== null
  const customized = Boolean(
    options.colorFormat || options.prefix || options.collections?.length || options.aliases === 'resolve',
  )

  if (!isAuthenticated) {
    return (
      <SignInPanel
        title="Sign in to export your tokens"
        description="Get CSS, Tailwind, TypeScript, SwiftUI, Compose and DTCG files of your UISqueezy tokens."
        actionLabel="Sign in to UISqueezy"
        onAction={onSignIn}
      />
    )
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(168px, 22%) minmax(0, 1fr)',
        height: '100%',
        minHeight: 0,
        background: 'var(--bg)',
        overflow: 'hidden',
      }}
    >
      <ExportFormatList active={format.id} onSelect={(id) => onChange({ format: id })} />
      <section style={{ display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
        <ExportToolbar
          format={format}
          canSave={Boolean(current) && !loading}
          onCopy={() => (activeFile ? ExportFile.copy(activeFile.content) : false)}
          onDownload={() => {
            for (const file of downloads) ExportFile.download(file.name, file.content)
          }}
        >
          {hasSettings && (
            <button
              type="button"
              aria-expanded={settingsOpen}
              title={customized ? 'Output settings (changed)' : 'Output settings'}
              onClick={() => setSettingsOpen(!settingsOpen)}
              style={{
                position: 'relative',
                height: 30,
                padding: '0 12px',
                borderRadius: 8,
                border: '1px solid var(--line)',
                background: settingsOpen ? 'var(--paper-2)' : 'var(--bg)',
                color: 'var(--ink-2)',
                fontSize: 12,
                fontWeight: 700,
                fontFamily: 'inherit',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2.5 4.5h11M2.5 11.5h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="6" cy="4.5" r="1.8" fill="var(--bg)" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="10" cy="11.5" r="1.8" fill="var(--bg)" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              Settings
              {customized && (
                <span
                  aria-hidden="true"
                  style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)' }}
                />
              )}
            </button>
          )}
          <ExportBundleMenu
            formats={bundleFormats}
            status={bundleStatus}
            error={bundleError}
            disabled={status === 'error' && !current}
            onDownload={onDownloadBundle}
          />
        </ExportToolbar>
        <ExportOptions format={format} axes={axes} options={options} onChange={onChange} />
        {settingsOpen && hasSettings && (
          <ExportOutputSettings format={format} options={options} collections={collections} onChange={onChange} />
        )}
        <div aria-busy={loading} style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex' }}>
          {status === 'error' ? (
            <div
              role="alert"
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '48px 24px',
                textAlign: 'center',
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-highlighted)' }}>
                The {format.label} file could not be created
              </span>
              <span style={{ maxWidth: 360, fontSize: 11, color: 'var(--text-muted)' }}>{error}</span>
              <button
                type="button"
                onClick={onRetry}
                style={{
                  marginTop: 6,
                  height: 30,
                  padding: '0 14px',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--primary)',
                  color: 'var(--on-primary)',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Try again
              </button>
            </div>
          ) : current ? (
            activeFile && (
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'grid',
                  gridTemplateColumns: files.length > 1 ? 'minmax(150px, 28%) minmax(0, 1fr)' : 'minmax(0, 1fr)',
                }}
              >
                {files.length > 1 && (
                  <ExportFileExplorer
                    files={files}
                    activeKey={activeFile.key}
                    folderName={format.id === 'dtcg' ? 'resolver' : 'modes'}
                    onSelect={(key) => setPicked({ format: format.id, key })}
                  />
                )}
                <ExportCodeWindow file={activeFile} warnings={current.warnings} />
              </div>
            )
          ) : (
            <div style={{ flex: 1, background: 'var(--bg-muted)' }} />
          )}
          {loading && current && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 2,
                background: 'color-mix(in oklch, var(--bg) 70%, transparent)',
                backdropFilter: 'blur(1.5px)',
              }}
            />
          )}
          {(loading || (!current && status !== 'error')) && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  borderRadius: 14,
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  boxShadow: '0 8px 24px var(--shadow-soft)',
                }}
              >
                <Loader label={`Preparing ${format.label}`} caption="Generated from your UISqueezy tokens" />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
