/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Loader, Skeleton } from '@/components/loader'
import { SignInPanel } from '@/components/sign-in-panel'
import {
  ExportBundlePanel,
  ExportCodeWindow,
  ExportFileExplorer,
  ExportFormatGrid,
  ExportHealthPanel,
  ExportOptions,
  ExportOutputSettings,
  ExportStepCard,
  ExportToolbar,
} from '@/screens/export/components'
import { ExportFile } from '@/screens/export/utils'
import { ExportFiles, ExportFormats } from '@/shared'
import type {
  ExportFormatId,
  IExportFormat,
  IExportModeAxis,
  IExportOptions,
  IExportResult,
  ITokenHealthIssue,
  ITokenHealthReport,
} from '@/types'
import { Button } from '@/ui'

interface IExportScreenProps {
  projectName?: string
  isAuthenticated: boolean
  axes: IExportModeAxis[] | null
  options: IExportOptions
  result: IExportResult | null
  status: 'idle' | 'loading' | 'success' | 'error'
  error: string | null
  stale: boolean
  stage: 'configure' | 'result'
  bundleFormats: ExportFormatId[]
  /** UISqueezy collections of a design tokens project; null on the legacy model. */
  collections: { id: string; name: string }[] | null
  /** Health check of a design tokens project; null on the legacy model or while the tokens load. */
  health: ITokenHealthReport | null
  onShowToken: (issue: ITokenHealthIssue) => void
  bundleStatus: 'idle' | 'loading' | 'error'
  bundleError: string | null
  onSignIn: () => void
  onOpen: () => void
  onChange: (patch: Partial<IExportOptions>) => void
  onGenerate: () => void
  onBack: () => void
  onRetry: () => void
  onDownloadBundle: (formats: ExportFormatId[]) => void
}

/** Token files rendered by UISqueezy: pick a format, set it up, generate, then copy or download. */
export function ExportScreen(props: IExportScreenProps) {
  const { isAuthenticated, stale, onOpen, onSignIn, stage } = props

  useEffect(() => {
    if (isAuthenticated && stale) onOpen()
  }, [isAuthenticated, stale, onOpen])

  if (!isAuthenticated) {
    return (
      <SignInPanel
        title="Sign in to export your tokens"
        description="Get CSS, Tailwind, TypeScript, Swift, Kotlin and DTCG files of your UISqueezy tokens."
        actionLabel="Sign in to UISqueezy"
        onAction={onSignIn}
      />
    )
  }

  return stage === 'result' ? <ExportResultView {...props} /> : <ExportConfigureView {...props} />
}

function hasFormatOptions(format: IExportFormat, axes: IExportModeAxis[] | null) {
  const themed = (axes ?? []).some((axis) => axis.modes.length > 1)
  return themed || format.id === 'tailwind' || format.id === 'kotlin'
}

function ExportConfigureView({
  axes,
  options,
  collections,
  health,
  onShowToken,
  onChange,
  onGenerate,
}: IExportScreenProps) {
  const format = ExportFormats.of(options.format)
  const loadingAxes = axes === null
  const hasOutput =
    ExportFormats.supportsColorFormat(format.id) || ExportFormats.supportsPrefix(format.id) || collections !== null
  const hasOptions = hasFormatOptions(format, axes)
  const packageValid = format.id !== 'kotlin' || ExportFormats.isPackageName(options.packageName)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, background: 'var(--bg)' }}>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {health && <ExportHealthPanel report={health} onShowToken={onShowToken} />}
        <ExportStepCard step={1} title="Choose a format" subtitle="The platform your tokens are going to" done>
          <ExportFormatGrid active={format.id} onSelect={(id) => onChange({ format: id })} />
        </ExportStepCard>
        <ExportStepCard
          step={2}
          title={`${format.label} settings`}
          subtitle="Themes and how values and names are written"
          done
        >
          {loadingAxes ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Skeleton width="55%" height={12} />
              <Skeleton width="38%" height={12} />
            </div>
          ) : hasOptions || hasOutput ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {hasOptions && <ExportOptions format={format} axes={axes} options={options} onChange={onChange} />}
              {hasOptions && hasOutput && <div style={{ height: 1, background: 'var(--line)' }} />}
              {hasOutput && (
                <ExportOutputSettings format={format} options={options} collections={collections} onChange={onChange} />
              )}
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: 11.5, color: 'var(--mid)' }}>
              {format.label} has no extra settings. It is generated from all of your tokens.
            </p>
          )}
        </ExportStepCard>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 16px',
          borderTop: '1px solid var(--line)',
          flexShrink: 0,
        }}
      >
        <span style={{ flex: 1, minWidth: 0, fontSize: 11, color: 'var(--mid)' }}>{format.description}</span>
        <Button size="lg" disabled={loadingAxes || !packageValid} onClick={onGenerate}>
          <Sparkles aria-hidden="true" />
          Generate {format.label}
        </Button>
      </div>
    </div>
  )
}

function ExportResultView({
  options,
  result,
  status,
  error,
  bundleFormats,
  bundleStatus,
  bundleError,
  onBack,
  onRetry,
  onDownloadBundle,
}: IExportScreenProps) {
  const format = ExportFormats.of(options.format)
  const current = result?.format === format.id ? result : null
  const loading = status === 'loading'
  const files = useMemo(() => (current && !loading ? ExportFiles.build(current) : []), [current, loading])
  const [picked, setPicked] = useState('main')
  const activeFile = files.find((file) => file.key === picked) ?? files[0]
  const downloads = files.filter((file) => file.role !== 'mode')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, background: 'var(--bg)' }}>
      <ExportToolbar
        format={format}
        canSave={Boolean(activeFile) && !loading}
        onBack={onBack}
        onCopy={() => (activeFile ? ExportFile.copy(activeFile.content) : false)}
        onDownload={() => {
          for (const file of downloads) ExportFile.download(file.name, file.content)
        }}
      />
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
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <Button variant="outline" onClick={onBack}>
                Change settings
              </Button>
              <Button onClick={onRetry}>Try again</Button>
            </div>
          </div>
        ) : activeFile && current ? (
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
                onSelect={setPicked}
              />
            )}
            <ExportCodeWindow file={activeFile} warnings={current.warnings} />
          </div>
        ) : (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--bg-muted)',
            }}
          >
            <Loader label={`Generating ${format.label}`} caption="From your UISqueezy tokens" />
          </div>
        )}
      </div>
      {status !== 'error' && (
        <ExportBundlePanel
          formats={bundleFormats}
          status={bundleStatus}
          error={bundleError}
          onDownload={onDownloadBundle}
        />
      )}
    </div>
  )
}
