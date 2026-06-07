import React from 'react'
import type { Config, StatusType } from '../types'
import { SyncIcon } from '../components/Icons'

const PullIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/>
    <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15"/>
  </svg>
)

interface HomeScreenProps {
  config: Config
  status: StatusType
  errorMessage: string | null
  lastSynced: string | null
  tokenCount: number
  onSync: () => void
  onPull: () => void
  onGoVariables: () => void
  onSignIn: () => void
  authMessage: string | null
}

function gateMessage(reason?: string | null): string | null {
  if (reason === 'permission_denied') return 'You do not have permission to perform this action.'
  if (reason === 'insufficient_credits') return 'Insufficient credits. Open billing to upgrade or wait for reset.'
  if (reason === 'plan_limit') return 'This action is not available on your current plan.'
  return null
}

export function HomeScreen({ config, status, errorMessage, lastSynced, tokenCount, onSync, onPull, onGoVariables, onSignIn, authMessage }: HomeScreenProps) {
  const isSyncing = status === 'syncing'
  const isPulling = status === 'pulling'
  const isBusy = isSyncing || isPulling
  const isSignedIn = !!config.session
  const isConfigured = (!!config.session || !!config.apiKey) && !!config.projectId
  const syncGate = gateMessage(config.capabilities?.actions.syncToFigma.reason)
  const pullGate = gateMessage(config.capabilities?.actions.pullFromFigma.reason)
  const disableSync = isBusy || !isConfigured || config.capabilities?.actions.syncToFigma.allowed === false
  const disablePull = isBusy || !isConfigured || config.capabilities?.actions.pullFromFigma.allowed === false
  const showCredits = config.capabilities?.planType === 'FREE'

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
      <div style={{ background: 'linear-gradient(135deg, #6C63FF 0%, #8B5CF6 100%)', borderRadius: 12, padding: 16, color: '#fff', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: -20, top: -20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ position: 'absolute', right: 10, bottom: -30, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Connected project</div>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>
          {isConfigured ? (config.projectName || config.projectId.slice(0, 8) + '...') : 'Not configured'}
        </div>
        {isSignedIn && (
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
            {config.session?.user.email}
          </div>
        )}
        {lastSynced && <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>Last sync: {lastSynced}</div>}
        {!isConfigured && <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)', marginTop: 4 }}>Go to Settings to connect</div>}
      </div>

      {isSignedIn && config.capabilities && (
        <div style={{ display: 'grid', gridTemplateColumns: showCredits ? '1fr 1fr' : '1fr', gap: 8 }}>
          <div style={{ background: '#f9fafb', border: '1px solid #f3f4f6', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>{config.capabilities.planType}{config.capabilities.isTrialActive ? ' trial' : ''}</div>
            <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>Plan</div>
          </div>
          {showCredits && (
            <div style={{ background: '#f9fafb', border: '1px solid #f3f4f6', borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>{config.capabilities.credits.balance}</div>
              <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>Credits</div>
            </div>
          )}
        </div>
      )}

      {tokenCount > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[{ label: 'Variables', value: tokenCount }, { label: 'Collections', value: 7 }].map(s => (
            <div key={s.label} style={{ background: '#f9fafb', border: '1px solid #f3f4f6', borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#111827', letterSpacing: '-0.02em' }}>{s.value}</div>
              <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {status === 'success' && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#15803d', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14 }}>OK</span>
          Sync completed.
          <button onClick={onGoVariables} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#16a34a', fontSize: 11, cursor: 'pointer', fontWeight: 600, padding: 0 }}>View {'->'}</button>
        </div>
      )}
      {status === 'pull-success' && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#15803d', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14 }}>OK</span>
          UISqueezy updated from Figma.
        </div>
      )}
      {status === 'error' && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>x</span> {errorMessage || 'Sync failed. Check your credentials in Settings.'}
        </div>
      )}
      {!isSignedIn && (
        <div style={{ background: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#4338ca', display: 'flex', alignItems: 'center', gap: 6 }}>
          Sign in to UISqueezy to select your projects.
        </div>
      )}
      {authMessage && (
        <div style={{ background: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#4338ca', display: 'flex', alignItems: 'center', gap: 6 }}>
          {authMessage}
        </div>
      )}
      {(syncGate || pullGate) && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>x</span> {syncGate || pullGate}
        </div>
      )}
      {status === 'syncing' && (
        <div style={{ background: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#4338ca', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>*</span>
          Syncing tokens to Figma...
        </div>
      )}
      {status === 'pulling' && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#15803d', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>*</span>
          Reading Figma variables...
        </div>
      )}

      <div style={{ flex: 1 }} />

      {!isSignedIn && (
        <button onClick={onSignIn} style={{
          width: '100%', padding: '11px',
          background: '#6C63FF',
          color: '#fff',
          border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 600,
          cursor: 'pointer',
          fontFamily: 'inherit', transition: 'background 0.15s', letterSpacing: '-0.01em',
        }}>
          Sign in to UISqueezy
        </button>
      )}

      <button onClick={onSync} disabled={disableSync} style={{
        width: '100%', padding: '11px',
        background: disableSync ? '#e5e7eb' : '#6C63FF',
        color: disableSync ? '#9ca3af' : '#fff',
        border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 600,
        cursor: disableSync ? 'not-allowed' : 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        fontFamily: 'inherit', transition: 'background 0.15s', letterSpacing: '-0.01em',
      }}>
        <SyncIcon />
        {isSyncing ? 'Syncing...' : 'Sync to Figma'}
      </button>

      <button onClick={onPull} disabled={disablePull} style={{
        width: '100%', padding: '10px',
        background: 'transparent',
        color: disablePull ? '#d1d5db' : '#6b7280',
        border: `1px solid ${disablePull ? '#f3f4f6' : '#e5e7eb'}`,
        borderRadius: 10, fontSize: 12, fontWeight: 500,
        cursor: disablePull ? 'not-allowed' : 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        fontFamily: 'inherit', transition: 'all 0.15s', letterSpacing: '-0.01em',
      }}>
        <PullIcon />
        {isPulling ? 'Pulling...' : 'Pull from Figma'}
      </button>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
