/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Sparkles, SquareTerminal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Loader, Skeleton } from '@/components/loader'
import { SignInPanel } from '@/components/sign-in-panel'
import { useI18n } from '@/i18n'
import {
  ExportBundlePanel,
  ExportCodeWindow,
  ExportFileExplorer,
  ExportFormatGrid,
  ExportHandoffSheet,
  ExportHealthPanel,
  ExportOptions,
  ExportOutputSettings,
  ExportStepCard,
  ExportToolbar,
} from '@/screens/export/components'
import { ExportFile, HANDOFF_ENV } from '@/screens/export/utils'
import { DeveloperHandoff, ExportFiles, ExportFormats } from '@/shared'
import type {
  ExportFormatId,
  IExportFormat,
  IExportModeAxis,
  IExportOptions,
  IExportResult,
  ITokenHealthIssue,
  ITokenHealthReport,
} from '@/types'
import { Button, Tooltip, TooltipContent, TooltipTrigger } from '@/ui'

interface IExportScreenProps {
  projectName?: string
  /** UISqueezy project the files come from; null when they are made from the open Figma file. */
  projectId: string | null
  signedIn: boolean
  /** Signed in, or reading the open Figma file (no UISqueezy project): the plugin renders the files. */
  canExport: boolean
  /** The files are made from the open Figma file, not from a UISqueezy project. */
  fromFigma: boolean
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

/** Token files: pick a format, set it up, generate, then copy or download. */
export function ExportScreen(props: IExportScreenProps) {
  const { t } = useI18n()
  const { canExport, stale, onOpen, onSignIn, stage } = props

  useEffect(() => {
    if (canExport && stale) onOpen()
  }, [canExport, stale, onOpen])

  if (!canExport) {
    return (
      <SignInPanel
        title={t('export.signIn.title')}
        description={t('export.signIn.description')}
        actionLabel={t('export.signIn.action')}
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
  const { t } = useI18n()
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
        <ExportStepCard step={1} title={t('export.steps.formatTitle')} subtitle={t('export.steps.formatSubtitle')} done>
          <ExportFormatGrid active={format.id} onSelect={(id) => onChange({ format: id })} />
        </ExportStepCard>
        <ExportStepCard
          step={2}
          title={t('export.steps.settingsTitle', { format: format.label })}
          subtitle={t('export.steps.settingsSubtitle')}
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
              {t('export.steps.noSettings', { format: format.label })}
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
        <span style={{ flex: 1, minWidth: 0, fontSize: 11, color: 'var(--mid)' }}>
          {t(`export.formats.${format.id}`)}
        </span>
        <Button size="lg" disabled={loadingAxes || !packageValid} onClick={onGenerate}>
          <Sparkles aria-hidden="true" />
          {t('export.generate', { format: format.label })}
        </Button>
      </div>
    </div>
  )
}

function ExportResultView({
  fromFigma,
  projectId,
  projectName,
  signedIn,
  onSignIn,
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
  const { t } = useI18n()
  const format = ExportFormats.of(options.format)
  const current = result?.format === format.id ? result : null
  const loading = status === 'loading'
  const files = useMemo(() => (current && !loading ? ExportFiles.build(current) : []), [current, loading])
  const [picked, setPicked] = useState('main')
  const activeFile = files.find((file) => file.key === picked) ?? files[0]
  const downloads = files.filter((file) => file.role !== 'mode')
  const [handoffOpen, setHandoffOpen] = useState(false)
  const hasModes = current?.hasModes ?? false
  const handoff = useMemo(
    () =>
      projectId
        ? DeveloperHandoff.build({
            ...HANDOFF_ENV,
            projectId,
            projectName: projectName || 'tokens',
            options,
            hasModes,
          })
        : null,
    [projectId, projectName, options, hasModes],
  )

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
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" onClick={() => setHandoffOpen(true)} aria-label={t('export.handoff.open')}>
              <SquareTerminal aria-hidden="true" />
              <span className="max-[899px]:hidden">{t('export.handoff.open')}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>{t('export.handoff.openHint')}</TooltipContent>
        </Tooltip>
      </ExportToolbar>
      <ExportHandoffSheet
        open={handoffOpen}
        onOpenChange={setHandoffOpen}
        format={format}
        handoff={handoff}
        signedIn={signedIn}
        onSignIn={onSignIn}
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
              {t('export.error.title', { format: format.label })}
            </span>
            <span style={{ maxWidth: 360, fontSize: 11, color: 'var(--text-muted)' }}>{error}</span>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <Button variant="outline" onClick={onBack}>
                {t('export.error.changeSettings')}
              </Button>
              <Button onClick={onRetry}>{t('export.error.tryAgain')}</Button>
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
            <Loader
              label={t('export.generating', { format: format.label })}
              caption={t(fromFigma ? 'export.generatingCaptionFigma' : 'export.generatingCaption')}
            />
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
