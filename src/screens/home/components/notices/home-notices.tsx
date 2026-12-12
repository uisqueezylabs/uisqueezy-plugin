// -----------------------------------------------------------------

// Copyright © 2026 UISqueezy Inc.
// Licensed under the MIT License. See LICENSE in the project root.
// -----------------------------------------------------------------

import type React from 'react'
import { AlertIcon, CheckIcon, InfoIcon, Spinner } from '@/components/icons'
import { useI18n } from '@/i18n'
import { PushSummaryNotices } from '@/screens/home/components/notices/push-summary-notices'
import { PullReportCard } from '@/screens/home/components/pull-report'
import { pushSuccessText } from '@/screens/home/utils'
import type { IActionGate, IPullReportSummary, IPushSummary } from '@/shared'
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
  const i18n = useI18n()
  const { t } = i18n
  return (
    <>
      {status === 'success' && (
        <div className="uq-notice uq-notice-success">
          <CheckIcon />
          <span>{pushSummary ? pushSuccessText(pushSummary, i18n) : t('home.notices.synced')}</span>
          <button type="button" onClick={onGoVariables} style={linkButtonStyle}>
            {t('home.notices.viewTokens')}
          </button>
        </div>
      )}
      {status === 'pull-success' && !pullReport && (
        <div className="uq-notice uq-notice-success">
          <CheckIcon />
          <span>{t('home.notices.pulled')}</span>
        </div>
      )}
      {pullReport && isConfigured && <PullReportCard report={pullReport} onDismiss={onDismissPullReport} />}
      {pushSummary && isConfigured && <PushSummaryNotices summary={pushSummary} />}
      {status === 'syncing' && (
        <div className="uq-notice">
          <Spinner />
          <span>{t('home.notices.syncing')}</span>
        </div>
      )}
      {status === 'pulling' && (
        <div className="uq-notice">
          <Spinner />
          <span>{t('home.notices.pulling')}</span>
        </div>
      )}
      {status === 'error' && errorMessage !== gate?.message && (
        <div className="uq-notice uq-notice-error">
          <AlertIcon />
          <span>{errorMessage || t('home.notices.syncFailed')}</span>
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
          <span>{t('home.notices.signInHint')}</span>
          <button type="button" onClick={onSignIn} style={{ ...linkButtonStyle, whiteSpace: 'nowrap' }}>
            {t('home.notices.signInLink')}
          </button>
        </div>
      )}
    </>
  )
}
