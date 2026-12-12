// -----------------------------------------------------------------

// Copyright © 2026 UISqueezy Inc.
// Licensed under the MIT License. See LICENSE in the project root.
// -----------------------------------------------------------------

import { type ReactNode, useMemo } from 'react'
import { Avatar } from '@/components/avatar'
import { CollectionsIcon, ExportIcon, VariablesIcon } from '@/components/icons'
import { AreaCard, PageFrame, PageHeader, PageSection } from '@/components/page'
import { useI18n } from '@/i18n'
import {
  GettingStarted,
  HomeActions,
  HomeNotices,
  LocalHome,
  PushReviewPanel,
  SyncDiffPanel,
} from '@/screens/home/components'
import { buildHomeAreas, getHomeState, planLabel } from '@/screens/home/utils'
import type { IPullReportSummary, IPushDecisions, IPushReview, IPushSummary, ISyncDiff } from '@/shared'
import { ExportFormats } from '@/shared'
import type { DesignTokenSource, IConfig, IDesignTokensView, ITokenHealthReport, StatusType } from '@/types'
import { Badge, Button } from '@/ui'

interface IHomeScreenProps {
  config: IConfig
  /** `figma`: the file is not linked to UISqueezy, Home shows what the file has. */
  source: DesignTokenSource | null
  /** Design tokens of the open file (source `figma`). */
  fileView: IDesignTokensView | null
  health: ITokenHealthReport | null
  status: StatusType
  errorMessage: string | null
  lastSynced: string | null
  tokenCount: number
  /** Figma collection count; known once the Collections screen has loaded. */
  collectionsCount: number | null
  onSync: () => void
  onPull: () => void
  onGoVariables: () => void
  onGoCollections: () => void
  onGoExport: () => void
  onGoSettings: () => void
  onSignIn: () => void
  authMessage: string | null
  pullReport: IPullReportSummary | null
  onDismissPullReport: () => void
  signInNotice: string | null
  pushSummary: IPushSummary | null
  pushReview: IPushReview | null
  onApplyPush: (decisions: IPushDecisions) => void
  onCancelPush: () => void
  /** Creates a project for an unlinked file (signed in). */
  onCreateProject?: (name: string) => void
  projectCreation?: { creating: boolean; error: string | null }
  /** How the file and a linked design tokens project differ; null for other projects. */
  syncDiff?: {
    diff: ISyncDiff | null
    status: 'idle' | 'loading' | 'success' | 'error'
    error: string | null
  } | null
}

export function HomeScreen({
  config,
  source,
  fileView,
  health,
  status,
  errorMessage,
  lastSynced,
  tokenCount,
  collectionsCount,
  onSync,
  onPull,
  onGoVariables,
  onGoCollections,
  onGoExport,
  onGoSettings,
  onSignIn,
  authMessage,
  pullReport,
  onDismissPullReport,
  signInNotice,
  pushSummary,
  pushReview,
  onApplyPush,
  onCancelPush,
  syncDiff = null,
  onCreateProject,
  projectCreation,
}: IHomeScreenProps) {
  const i18n = useI18n()
  const { t } = i18n
  const state = useMemo(() => getHomeState(config, status), [config, status])

  if (source === 'figma') {
    return (
      <LocalHome
        view={fileView}
        health={health}
        isSignedIn={state.isSignedIn}
        status={status}
        errorMessage={errorMessage}
        authMessage={authMessage}
        signInNotice={signInNotice}
        onSignIn={onSignIn}
        onChooseProject={onGoSettings}
        onCreateProject={onCreateProject}
        isCreatingProject={projectCreation?.creating}
        createProjectError={projectCreation?.error}
        onGoVariables={onGoVariables}
        onGoExport={onGoExport}
      />
    )
  }

  if (pushReview && state.isConfigured) {
    return (
      <PushReviewPanel
        review={pushReview}
        onApply={onApplyPush}
        onCancel={onCancelPush}
        onPullFirst={onPull}
        canPull={state.pullGate.allowed}
      />
    )
  }

  const areas = buildHomeAreas(
    {
      tokenCount,
      collectionsCount,
      capabilities: config.capabilities,
      lastSynced,
      formatCount: ExportFormats.all.length,
    },
    i18n,
  )
  const email = config.session?.user.email

  return (
    <PageFrame footer={state.isConfigured ? <HomeActions state={state} onPull={onPull} onSync={onSync} /> : undefined}>
      <PageHeader
        leading={<Avatar name={state.projectName || 'UISqueezy'} size={40} fontSize={16} />}
        title={state.isConfigured ? state.projectName : t('home.noProject')}
        description={email ? t('home.connectedProjectAs', { email }) : t('home.connectedProject')}
        actions={
          <>
            {config.capabilities && <Badge variant="outline">{planLabel(config.capabilities, i18n)}</Badge>}
            {!state.isConfigured && (
              <Button variant="outline" onClick={onGoSettings}>
                {t('home.chooseProject')}
              </Button>
            )}
          </>
        }
      />
      {state.isConfigured && (
        <PageSection label={t('home.overview')}>
          <div className="uq-area-grid">
            <AreaCard
              title={t('home.areas.tokens')}
              icon={<VariablesIcon active={false} />}
              {...areas.tokens}
              action={{ label: t('home.areas.openTokens'), onClick: onGoVariables }}
            />
            <AreaCard
              title={t('home.areas.figma')}
              icon={<CollectionsIcon active={false} />}
              {...areas.figma}
              action={{ label: t('home.areas.openCollections'), onClick: onGoCollections }}
            />
            <AreaCard
              title={t('home.areas.export')}
              icon={<ExportIcon active={false} />}
              {...areas.export}
              action={{ label: t('home.areas.openExport'), onClick: onGoExport }}
            />
          </div>
        </PageSection>
      )}
      {state.isConfigured && syncDiff && (
        <SyncDiffPanel
          diff={syncDiff.diff}
          status={syncDiff.status}
          error={syncDiff.error}
          canPull={state.pullGate.allowed}
          isPulling={status === 'pulling'}
          onPull={onPull}
        />
      )}
      <HomeNoticesSection>
        <HomeNotices
          status={status}
          errorMessage={errorMessage}
          authMessage={authMessage}
          gate={state.gate}
          isSignedIn={state.isSignedIn}
          isConfigured={state.isConfigured}
          pullReport={pullReport}
          pushSummary={pushSummary}
          onDismissPullReport={onDismissPullReport}
          onGoVariables={onGoVariables}
          onSignIn={onSignIn}
        />
      </HomeNoticesSection>
      {state.isConfigured && !syncDiff && status === 'idle' && !lastSynced && (
        <PageSection label={t('home.getStarted')}>
          <div style={{ padding: '16px 18px 18px' }}>
            <GettingStarted />
          </div>
        </PageSection>
      )}
    </PageFrame>
  )
}

/** Notices sit between the overview and the next section; nothing renders when there are none. */
function HomeNoticesSection({ children }: { children: ReactNode }) {
  return <div className="uq-home-notices">{children}</div>
}
