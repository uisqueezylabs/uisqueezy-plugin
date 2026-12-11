/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type CSSProperties, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Loader } from '@/components/loader'
import { SignInPanel } from '@/components/sign-in-panel'
import { ExportFormatList, ExportOptions, ExportPreview, ExportToolbar } from '@/screens/export/components'
import { ExportFile } from '@/screens/export/utils'
import { ExportFormats } from '@/shared'
import type { IExportModeAxis, IExportOptions, IExportResult } from '@/types'

interface IExportScreenProps {
  projectName?: string
  isAuthenticated: boolean
  axes: IExportModeAxis[] | null
  options: IExportOptions
  result: IExportResult | null
  status: 'idle' | 'loading' | 'success' | 'error'
  error: string | null
  stale: boolean
  onSignIn: () => void
  onOpen: () => void
  onChange: (patch: Partial<IExportOptions>) => void
  onRetry: () => void
}

const CENTERED: CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 15,
  display: 'grid',
  placeItems: 'center',
  pointerEvents: 'none',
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
  onSignIn,
  onOpen,
  onChange,
  onRetry,
}: IExportScreenProps) {
  useEffect(() => {
    if (isAuthenticated && stale) onOpen()
  }, [isAuthenticated, stale, onOpen])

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

  const format = ExportFormats.of(options.format)
  const fileName = ExportFormats.fileName(projectName, format.id)
  const current = result?.format === format.id ? result : null
  const loading = status === 'loading'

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
          onCopy={() => (current ? ExportFile.copy(current.content) : false)}
          onDownload={() => current && ExportFile.download(fileName, current.content)}
        />
        <ExportOptions format={format} axes={axes} options={options} onChange={onChange} />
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
            <ExportPreview content={current.content} language={format.language} warnings={current.warnings} />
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
          {(loading || (!current && status !== 'error')) &&
            typeof document !== 'undefined' &&
            createPortal(
              <div style={CENTERED}>
                <div
                  style={{
                    borderRadius: 14,
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                    boxShadow: '0 8px 24px var(--shadow-soft)',
                  }}
                >
                  <Loader label={`Preparing ${format.label}`} caption="Rendered from your UISqueezy tokens" />
                </div>
              </div>,
              document.body,
            )}
        </div>
      </section>
    </div>
  )
}
