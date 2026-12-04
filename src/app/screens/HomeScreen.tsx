import React from 'react'
import type { Config, StatusType } from '../types'
import { Logo, SyncIcon } from '../components/Icons'
import { gateAction, primaryGate } from '../plugin/permissions'
import type { PullReportSummary } from '../plugin/pull-report'
import { PullReportCard } from '../components/PullReportCard'
import { PushSummaryNotices, pushSuccessText } from '../components/PushSummaryNotices'
import { PushReviewPanel } from '../components/PushReviewPanel'
import type { PushDecisions, PushReview } from '../plugin/push/review'
import type { PushSummary } from '../plugin/push/push'

const PullIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
  </svg>
)

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
)

const AlertIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" /><path d="M12 8v4" /><path d="M12 16h.01" />
  </svg>
)

const InfoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" /><path d="M12 16v-4" /><path d="M12 8h.01" />
  </svg>
)

const Spinner = () => (
  <svg className="uq-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M21 12a9 9 0 1 1-6.2-8.56" />
  </svg>
)

interface HomeScreenProps {
  config: Config
  status: StatusType
  errorMessage: string | null
  lastSynced: string | null
  tokenCount: number
  /** Figma'daki koleksiyon sayısı; Collections ekranı açılınca bilinir */
  collectionsCount: number | null
  onSync: () => void
  onPull: () => void
  onGoVariables: () => void
  onGoSettings: () => void
  onSignIn: () => void
  authMessage: string | null
  pullReport: PullReportSummary | null
  onDismissPullReport: () => void
  signInNotice: string | null
  pushSummary: PushSummary | null
  pushReview: PushReview | null
  onApplyPush: (decisions: PushDecisions) => void
  onCancelPush: () => void
}

const PLAN_LABEL: Record<string, string> = { FREE: 'Free plan', PRO: 'Pro plan', TEAM: 'Team plan' }

/**
 * Genel bakış: Studio'daki çerçeveli düzen. Üstte bağlı proje kartı ve gerçek sayılar, altında
 * durum bildirimleri; aksiyonlar alt çubukta (çizgili Pull, siyah Sync). Oturum yoksa tek CTA.
 */
export function HomeScreen({ config, status, errorMessage, lastSynced, tokenCount, collectionsCount, onSync, onPull, onGoVariables, onGoSettings, onSignIn, authMessage, pullReport, onDismissPullReport, signInNotice, pushSummary, pushReview, onApplyPush, onCancelPush }: HomeScreenProps) {
  const isSyncing = status === 'syncing'
  const isPulling = status === 'pulling'
  const isBusy = isSyncing || isPulling
  const isSignedIn = !!config.session
  const isConfigured = !!config.session && !!config.projectId
  const caps = config.capabilities
  const syncGate = gateAction(caps, 'syncToFigma')
  const pullGate = gateAction(caps, 'pullFromFigma')
  const gate = primaryGate(caps)
  const disableSync = isBusy || !isConfigured || !syncGate.allowed
  const disablePull = isBusy || !isConfigured || !pullGate.allowed
  const projectName = config.projectName || (config.projectId ? config.projectId.slice(0, 8) : '')

  // ─── Oturum yok: tek ekran, tek aksiyon ────────────────────────────────────
  if (!isSignedIn && !isConfigured) {
    return (
      <div className="uq-dots" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--bg-muted)' }}>
        <div style={{ width: '100%', maxWidth: 340, background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: 12, padding: 24, textAlign: 'center', boxShadow: '0 14px 28px -18px var(--shadow-soft)' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}><Logo size={36} /></div>
          <div style={{ marginTop: 14, fontSize: 15, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--ink)' }}>Connect UISqueezy</div>
          <div style={{ marginTop: 6, fontSize: 11.5, lineHeight: 1.55, color: 'var(--mid)' }}>
            Sign in to choose a project and sync its design tokens to Figma Variables.
          </div>
          {authMessage ? (
            <div className="uq-notice" style={{ marginTop: 14, justifyContent: 'center' }}><Spinner />{authMessage}</div>
          ) : status === 'error' ? (
            <div className="uq-notice uq-notice-error" style={{ marginTop: 14, textAlign: 'left' }}><AlertIcon /><span>{errorMessage || 'Sign in failed. Please try again.'}</span></div>
          ) : signInNotice && (
            <div className="uq-notice" style={{ marginTop: 14, textAlign: 'left' }}><InfoIcon /><span>{signInNotice}</span></div>
          )}
          <button className="uq-btn uq-btn-primary" style={{ marginTop: 16, width: '100%' }} onClick={onSignIn}>
            {status === 'error' && !authMessage ? 'Try again' : 'Sign in to UISqueezy'}
          </button>
        </div>
      </div>
    )
  }

  if (pushReview && isConfigured) {
    return (
      <PushReviewPanel
        review={pushReview}
        onApply={onApplyPush}
        onCancel={onCancelPush}
        onPullFirst={onPull}
        canPull={pullGate.allowed}
      />
    )
  }

  const stats: Array<{ label: string; value: React.ReactNode }> = [
    { label: 'Variables', value: tokenCount > 0 ? tokenCount : <span style={{ color: 'var(--soft)' }}>Not synced</span> },
    ...(collectionsCount ? [{ label: 'Collections', value: collectionsCount }] : []),
    ...(caps?.planType === 'FREE' && !caps.isTrialActive ? [{ label: 'Credits left', value: caps.credits.balance }] : []),
    { label: 'Last sync', value: lastSynced ?? <span style={{ color: 'var(--soft)' }}>Not yet</span> },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Bağlı proje */}
        <section style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden' }}>
          <div className="uq-dots" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: 'var(--bg-muted)', borderBottom: '1px solid var(--line)' }}>
            <span style={{ width: 36, height: 36, borderRadius: 9, flexShrink: 0, background: 'var(--primary)', color: 'var(--on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700 }}>
              {(projectName || '?').charAt(0).toUpperCase()}
            </span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 10.5, color: 'var(--mid)' }}>Connected project</div>
              <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {isConfigured ? projectName : 'No project selected'}
              </div>
              {config.session?.user.email && (
                <div style={{ fontSize: 10.5, color: 'var(--mid)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{config.session.user.email}</div>
              )}
            </div>
            {caps && (
              <span style={{ flexShrink: 0, background: 'var(--bg)', border: '1px solid var(--line-2)', borderRadius: 999, padding: '2px 8px', fontSize: 10.5, fontWeight: 600, color: 'var(--ink-2)' }}>
                {caps.isTrialActive ? 'Trial' : PLAN_LABEL[caps.planType] ?? caps.planType}
              </span>
            )}
            {!isConfigured && (
              <button className="uq-btn uq-btn-outline" style={{ height: 30, flexShrink: 0 }} onClick={onGoSettings}>Choose project</button>
            )}
          </div>

          {isConfigured && (
            <dl style={{ display: 'grid', gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}>
              {stats.map((stat, i) => (
                <div key={stat.label} style={{ padding: '11px 14px', borderLeft: i ? '1px solid var(--line)' : 'none', minWidth: 0 }}>
                  <dt style={{ fontSize: 10.5, color: 'var(--mid)' }}>{stat.label}</dt>
                  <dd style={{ marginTop: 3, fontSize: 14, fontWeight: 700, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {/* Durum */}
        {status === 'success' && (
          <div className="uq-notice uq-notice-success">
            <CheckIcon />
            <span>{pushSummary ? pushSuccessText(pushSummary) : 'Tokens synced to Figma Variables.'}</span>
            <button onClick={onGoVariables} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--ink)', fontSize: 11, fontWeight: 700, cursor: 'pointer', padding: 0 }}>View tokens →</button>
          </div>
        )}
        {status === 'pull-success' && !pullReport && (
          <div className="uq-notice uq-notice-success"><CheckIcon /><span>UISqueezy updated from Figma.</span></div>
        )}
        {pullReport && isConfigured && <PullReportCard report={pullReport} onDismiss={onDismissPullReport} />}
        {pushSummary && isConfigured && <PushSummaryNotices summary={pushSummary} />}
        {isSyncing && <div className="uq-notice"><Spinner /><span>Syncing tokens to Figma…</span></div>}
        {isPulling && <div className="uq-notice"><Spinner /><span>Reading Figma variables…</span></div>}
        {status === 'error' && errorMessage !== gate?.message && (
          <div className="uq-notice uq-notice-error"><AlertIcon /><span>{errorMessage || 'Sync failed. Check your connection in Settings.'}</span></div>
        )}
        {gate?.message && (
          gate.tone === 'info'
            ? <div className="uq-notice"><InfoIcon /><span>{gate.message}</span></div>
            : <div className="uq-notice uq-notice-error"><AlertIcon /><span>{gate.message}</span></div>
        )}
        {authMessage && <div className="uq-notice"><Spinner /><span>{authMessage}</span></div>}
        {!isSignedIn && isConfigured && (
          <div className="uq-notice">
            <InfoIcon />
            <span>Sign in to UISqueezy to see your projects, plan and credits.</span>
            <button onClick={onSignIn} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--ink)', fontSize: 11, fontWeight: 700, cursor: 'pointer', padding: 0, whiteSpace: 'nowrap' }}>Sign in →</button>
          </div>
        )}

        {/* Ne yapar */}
        {isConfigured && status === 'idle' && !lastSynced && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { icon: <SyncIcon />, title: 'Sync to Figma', text: 'Create or update Figma Variables from this project’s tokens.' },
              { icon: <PullIcon />, title: 'Pull from Figma', text: 'Send this file’s variable collections back to UISqueezy.' },
            ].map(item => (
              <div key={item.title} style={{ border: '1px dashed var(--line-2)', borderRadius: 10, padding: 12 }}>
                <span style={{ width: 26, height: 26, borderRadius: 7, border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink)' }}>{item.icon}</span>
                <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>{item.title}</div>
                <div style={{ marginTop: 2, fontSize: 11, lineHeight: 1.5, color: 'var(--mid)' }}>{item.text}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Aksiyonlar */}
      {isConfigured && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, padding: '10px 16px', borderTop: '1px solid var(--line)', flexShrink: 0 }}>
          <button className="uq-btn uq-btn-outline" onClick={onPull} disabled={disablePull} title={pullGate.message ?? undefined}>
            {isPulling ? <Spinner /> : <PullIcon />}
            {isPulling ? 'Pulling…' : 'Pull from Figma'}
          </button>
          <button className="uq-btn uq-btn-primary" onClick={onSync} disabled={disableSync} title={syncGate.message ?? undefined}>
            {isSyncing ? <Spinner /> : <SyncIcon />}
            {isSyncing ? 'Syncing…' : 'Sync to Figma'}
          </button>
        </div>
      )}
    </div>
  )
}
