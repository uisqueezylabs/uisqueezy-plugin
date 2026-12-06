// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IActionGate } from '@plugin/permissions'
import type { IPullReportSummary } from '@plugin/pull-report'
import type { IPushSummary } from '@plugin/push/push'
import type React from 'react'
import { AlertIcon, CheckIcon, InfoIcon, Spinner } from '@/components/icons'
import { PushSummaryNotices } from '@/screens/home/components/notices/push-summary-notices'
import { PullReportCard } from '@/screens/home/components/pull-report'
import { pushSuccessText } from '@/screens/home/utils'
import type { StatusType } from '@/types'

interface IHomeNoticesProps {
  status: StatusType
  errorMessage: string | null
  authMessage: string | null
  gate: IActionGate | null
  isSignedIn: boolean
  isConfigured: boolean
  pullReport: IPullReportSummary | null
  pushSummary: IPushSummary | null
  onDismissPullReport: () => void
  onGoVariables: () => void
  onSignIn: () => void
}

const linkButtonStyle: React.CSSProperties = {
  marginLeft: 'auto',
  background: 'none',
  border: 'none',
  color: 'var(--ink)',
  fontSize: 11,
  fontWeight: 700,
  cursor: 'pointer',
  padding: 0,
}

/** Status, outcome and permission notices of the Home screen, in display order. */
export function HomeNotices({
  status,
  errorMessage,
  authMessage,
  gate,
  isSignedIn,
  isConfigured,
  pullReport,
  pushSummary,
  onDismissPullReport,
  onGoVariables,
  onSignIn,
}: IHomeNoticesProps) {
  return (
    <>
      {status === 'success' && (
        <div className="uq-notice uq-notice-success">
          <CheckIcon />
          <span>{pushSummary ? pushSuccessText(pushSummary) : 'Tokens synced to Figma Variables.'}</span>
          <button type="button" onClick={onGoVariables} style={linkButtonStyle}>
            View tokens →
          </button>
        </div>
      )}
      {status === 'pull-success' && !pullReport && (
        <div className="uq-notice uq-notice-success">
          <CheckIcon />
          <span>UISqueezy updated from Figma.</span>
        </div>
      )}
      {pullReport && isConfigured && <PullReportCard report={pullReport} onDismiss={onDismissPullReport} />}
      {pushSummary && isConfigured && <PushSummaryNotices summary={pushSummary} />}
      {status === 'syncing' && (
        <div className="uq-notice">
          <Spinner />
          <span>Syncing tokens to Figma…</span>
        </div>
      )}
      {status === 'pulling' && (
        <div className="uq-notice">
          <Spinner />
          <span>Reading Figma variables…</span>
        </div>
      )}
      {status === 'error' && errorMessage !== gate?.message && (
        <div className="uq-notice uq-notice-error">
          <AlertIcon />
          <span>{errorMessage || 'Sync failed. Check your connection in Settings.'}</span>
        </div>
      )}
      {gate?.message &&
        (gate.tone === 'info' ? (
          <div className="uq-notice">
            <InfoIcon />
            <span>{gate.message}</span>
          </div>
        ) : (
          <div className="uq-notice uq-notice-error">
            <AlertIcon />
            <span>{gate.message}</span>
          </div>
        ))}
      {authMessage && (
        <div className="uq-notice">
          <Spinner />
          <span>{authMessage}</span>
        </div>
      )}
      {!isSignedIn && isConfigured && (
        <div className="uq-notice">
          <InfoIcon />
          <span>Sign in to UISqueezy to see your projects, plan and credits.</span>
          <button type="button" onClick={onSignIn} style={{ ...linkButtonStyle, whiteSpace: 'nowrap' }}>
            Sign in →
          </button>
        </div>
      )}
    </>
  )
}
