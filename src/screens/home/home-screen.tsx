// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IPullReportSummary } from '@plugin/pull-report'
import type { IPushSummary } from '@plugin/push/push'
import type { IPushDecisions, IPushReview } from '@plugin/push/review'
import { useMemo } from 'react'
import {
  GettingStarted,
  HomeActions,
  HomeNotices,
  ProjectCard,
  PushReviewPanel,
  SignInCard,
} from '@/screens/home/components'
import { buildProjectStats, getHomeState } from '@/screens/home/utils'
import type { IConfig, StatusType } from '@/types'

interface IHomeScreenProps {
  config: IConfig
  status: StatusType
  errorMessage: string | null
  lastSynced: string | null
  tokenCount: number
  /** Figma collection count; known once the Collections screen has loaded. */
  collectionsCount: number | null
  onSync: () => void
  onPull: () => void
  onGoVariables: () => void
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
}

export function HomeScreen({
  config,
  status,
  errorMessage,
  lastSynced,
  tokenCount,
  collectionsCount,
  onSync,
  onPull,
  onGoVariables,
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
}: IHomeScreenProps) {
  const state = useMemo(() => getHomeState(config, status), [config, status])

  if (!state.isSignedIn && !state.isConfigured) {
    return (
      <SignInCard
        status={status}
        errorMessage={errorMessage}
        authMessage={authMessage}
        signInNotice={signInNotice}
        onSignIn={onSignIn}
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

  const stats = buildProjectStats({ tokenCount, collectionsCount, capabilities: config.capabilities, lastSynced })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <ProjectCard
          projectName={state.projectName}
          email={config.session?.user.email}
          capabilities={config.capabilities}
          isConfigured={state.isConfigured}
          stats={stats}
          onChooseProject={onGoSettings}
        />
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
        {state.isConfigured && status === 'idle' && !lastSynced && <GettingStarted />}
      </div>

      {state.isConfigured && <HomeActions state={state} onPull={onPull} onSync={onSync} />}
    </div>
  )
}
