import React from 'react'
import type { Config, StatusType } from '../types'
import { SyncIcon } from '../components/Icons'

interface HomeScreenProps {
  config: Config
  status: StatusType
  lastSynced: string | null
  tokenCount: number
  onSync: () => void
  onGoVariables: () => void
}

export function HomeScreen({ config, status, lastSynced, tokenCount, onSync, onGoVariables }: HomeScreenProps) {
  const isSyncing = status === 'syncing'
  const isConfigured = !!config.apiKey && !!config.projectId

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
      {/* Project card */}
      <div style={{ background: 'linear-gradient(135deg, #6C63FF 0%, #8B5CF6 100%)', borderRadius: 12, padding: 16, color: '#fff', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: -20, top: -20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ position: 'absolute', right: 10, bottom: -30, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Connected project</div>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>
          {isConfigured ? (config.projectName || config.projectId.slice(0, 8) + '…') : 'Not configured'}
        </div>
        {lastSynced && <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>Last sync: {lastSynced}</div>}
        {!isConfigured && <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)', marginTop: 4 }}>Go to Settings to configure</div>}
      </div>

      {/* Stats */}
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

      {/* Status banners */}
      {status === 'success' && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#15803d', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14 }}>✓</span>
          Sync completed.
          <button onClick={onGoVariables} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#16a34a', fontSize: 11, cursor: 'pointer', fontWeight: 600, padding: 0 }}>View →</button>
        </div>
      )}
      {status === 'error' && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>✕</span> Sync failed. Check your credentials in Settings.
        </div>
      )}
      {status === 'syncing' && (
        <div style={{ background: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#4338ca', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⟳</span>
          Syncing tokens to Figma…
        </div>
      )}

      <div style={{ flex: 1 }} />

      <button onClick={onSync} disabled={isSyncing || !isConfigured} style={{
        width: '100%', padding: '11px',
        background: isSyncing || !isConfigured ? '#e5e7eb' : '#6C63FF',
        color: isSyncing || !isConfigured ? '#9ca3af' : '#fff',
        border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 600,
        cursor: isSyncing || !isConfigured ? 'not-allowed' : 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        fontFamily: 'inherit', transition: 'background 0.15s', letterSpacing: '-0.01em',
      }}>
        <SyncIcon />
        {isSyncing ? 'Syncing…' : 'Sync to Figma'}
      </button>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}