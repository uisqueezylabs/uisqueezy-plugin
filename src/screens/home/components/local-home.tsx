/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Lock, Palette, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar } from '@/components/avatar'
import { AlertIcon, ExportIcon, InfoIcon, Spinner, VariablesIcon } from '@/components/icons'
import { AreaCard, PageFrame, PageHeader, PageSection } from '@/components/page'
import { useI18n } from '@/i18n'
import { buildLocalHomeAreas } from '@/screens/home/utils'
import { ExportFormats } from '@/shared'
import type { IDesignTokensView, ITokenHealthReport, StatusType } from '@/types'
import { Button, Tooltip, TooltipContent, TooltipTrigger } from '@/ui'

interface ILocalHomeProps {
  view: IDesignTokensView | null
  health: ITokenHealthReport | null
  isSignedIn: boolean
  status: StatusType
  errorMessage: string | null
  authMessage: string | null
  signInNotice: string | null
  onSignIn: () => void
  onChooseProject: () => void
  /** Signed in: a new project for this file, named after it. */
  onCreateProject?: (name: string) => void
  isCreatingProject?: boolean
  createProjectError?: string | null
  onGoVariables: () => void
  onGoExport: () => void
}

/**
 * Home for a Figma file that is not linked to UISqueezy (signed out, or signed in without a
 * project): what the file has, read in place, and what connecting adds.
 */
export function LocalHome(props: ILocalHomeProps) {
  const { view, health, isSignedIn, onSignIn, onChooseProject, onGoVariables, onGoExport } = props
  const i18n = useI18n()
  const { t } = i18n
  const areas = buildLocalHomeAreas(view, health, ExportFormats.all.length, i18n)
  const fileName = view?.fileName || t('home.local.untitled')
  const connect = isSignedIn ? onChooseProject : onSignIn

  return (
    <PageFrame footer={<LockedActions onConnect={connect} />}>
      <PageHeader
        leading={<Avatar name={fileName} size={40} fontSize={16} />}
        title={fileName}
        description={t('home.local.notLinked')}
      />
      <PageSection label={t('home.local.thisFile')}>
        <div className="uq-area-grid">
          <AreaCard
            title={t('home.areas.tokens')}
            icon={<VariablesIcon active={false} />}
            {...areas.tokens}
            action={{ label: t('home.areas.openTokens'), onClick: onGoVariables }}
          />
          <AreaCard
            title={t('home.local.styles')}
            icon={<Palette size={16} aria-hidden="true" />}
            {...areas.styles}
            action={{ label: t('home.local.openStyles'), onClick: onGoVariables }}
          />
          <AreaCard
            title={t('home.local.health')}
            icon={<ShieldCheck size={16} aria-hidden="true" />}
            {...areas.health}
            action={{ label: t('home.local.openHealth'), onClick: onGoExport }}
          />
          <AreaCard
            title={t('home.areas.export')}
            icon={<ExportIcon active={false} />}
            {...areas.export}
            action={{ label: t('home.areas.openExport'), onClick: onGoExport }}
          />
        </div>
      </PageSection>
      <PageSection label="UISqueezy">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '16px 18px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 260px', minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-highlighted)' }}>
                {isSignedIn ? t('home.local.linkTitle') : t('home.local.connectTitle')}
              </div>
              <p style={{ margin: '4px 0 0', fontSize: 11.5, lineHeight: 1.5, color: 'var(--text-muted)' }}>
                {isSignedIn ? t('home.local.linkDescription') : t('home.local.connectDescription')}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {isSignedIn && props.onCreateProject && (
                <Button
                  size="lg"
                  onClick={() => props.onCreateProject?.(view?.fileName || fileName)}
                  disabled={props.isCreatingProject}
                >
                  {props.isCreatingProject && <Spinner />}
                  {t('home.local.createProject')}
                </Button>
              )}
              <Button
                size="lg"
                variant={isSignedIn && props.onCreateProject ? 'outline' : 'default'}
                onClick={connect}
                disabled={!!props.authMessage || props.isCreatingProject}
              >
                {isSignedIn ? t('home.local.pickProject') : t('common.signIn')}
              </Button>
            </div>
          </div>
          {isSignedIn && props.createProjectError && (
            <div
              className="uq-notice"
              role="alert"
              style={{ borderColor: 'var(--error-border)', background: 'var(--error-bg)', color: 'var(--error)' }}
            >
              {props.createProjectError}
            </div>
          )}
          <ConnectNotice {...props} />
        </div>
      </PageSection>
    </PageFrame>
  )
}

/** Sign-in progress, a failed sign-in or why the session ended. */
function ConnectNotice({ status, errorMessage, authMessage, signInNotice, isSignedIn }: ILocalHomeProps) {
  const { t } = useI18n()
  let content: ReactNode = null
  if (authMessage) {
    content = (
      <div className="uq-notice">
        <Spinner />
        {authMessage}
      </div>
    )
  } else if (!isSignedIn && status === 'error') {
    content = (
      <div className="uq-notice uq-notice-error">
        <AlertIcon />
        <span>{errorMessage || t('home.signIn.failed')}</span>
      </div>
    )
  } else if (signInNotice) {
    content = (
      <div className="uq-notice">
        <InfoIcon />
        <span>{signInNotice}</span>
      </div>
    )
  }
  return content
}

/** Pull and Sync stay in sight with a lock: they need a UISqueezy project, and a click starts connecting. */
function LockedActions({ onConnect }: { onConnect: () => void }) {
  const { t } = useI18n()
  const action = (label: string) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button size="lg" variant="outline" onClick={onConnect} aria-label={`${label}: ${t('home.local.locked')}`}>
          <Lock aria-hidden="true" />
          {label}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{t('home.local.locked')}</TooltipContent>
    </Tooltip>
  )
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 8,
        padding: '10px 16px',
        borderTop: '1px solid var(--line)',
        flexShrink: 0,
      }}
    >
      {action(t('home.actions.pull'))}
      {action(t('home.actions.sync'))}
    </div>
  )
}
