import React, { useState, useEffect } from 'react'
import type { SyncMessage } from '../types'

interface Props {
  onSync: (msg: SyncMessage) => void
  isSyncing: boolean
  initialProjectId?: string
  initialApiKey?: string
}

const label: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 500,
  color: 'var(--mid)',
  marginBottom: 5,
}

const input: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  border: '1px solid var(--line)',
  borderRadius: 8,
  fontSize: 12,
  color: 'var(--ink)',
  background: 'var(--bg)',
  outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s',
  marginBottom: 14,
  fontFamily: 'inherit',
}

export default function SyncForm({ onSync, isSyncing, initialProjectId = '', initialApiKey = '' }: Props) {
  const [apiKey, setApiKey]       = useState(initialApiKey)
  const [projectId, setProjectId] = useState(initialProjectId)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  useEffect(() => {
    if (initialProjectId) setProjectId(initialProjectId)
    if (initialApiKey)   setApiKey(initialApiKey)
  }, [initialProjectId, initialApiKey])

  const isAutoFilled = !!initialProjectId && !!initialApiKey
  const canSync = !!apiKey && !!projectId && !isSyncing

  const handleSubmit = () => {
    if (!canSync) return
    onSync({ type: 'sync', apiKey: apiKey.trim(), projectId: projectId.trim() })
  }

  const focusStyle = (field: string): React.CSSProperties => ({
    ...input,
    borderColor: focusedField === field ? 'var(--accent)' : 'var(--line)',
    boxShadow: focusedField === field ? '0 0 0 3px var(--accent-2)' : 'none',
  })

  return (
    <div>
      {isAutoFilled && (
        <div style={{
          background: 'var(--accent-2)',
          border: '1px solid var(--line-2)',
          borderRadius: 8,
          padding: '8px 12px',
          fontSize: 11,
          color: 'var(--moss)',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 7,
        }}>
          <span style={{ fontSize: 14 }}>✓</span>
          <span>Project connected. Ready to sync.</span>
        </div>
      )}

      <div>
        <label style={label}>API Key</label>
        <input
          style={focusStyle('apiKey')}
          type="password"
          value={apiKey}
          placeholder="uisq_live_••••••••••••"
          disabled={isSyncing}
          onChange={e => setApiKey(e.target.value)}
          onFocus={() => setFocusedField('apiKey')}
          onBlur={() => setFocusedField(null)}
        />
      </div>

      {!isAutoFilled && (
        <div>
          <label style={label}>Project ID</label>
          <input
            style={focusStyle('projectId')}
            type="text"
            value={projectId}
            placeholder="83cfd277-7fb4-43ef-81cb-..."
            disabled={isSyncing}
            onChange={e => setProjectId(e.target.value)}
            onFocus={() => setFocusedField('projectId')}
            onBlur={() => setFocusedField(null)}
          />
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!canSync}
        style={{
          width: '100%',
          padding: '10px',
          background: canSync ? 'var(--primary)' : 'var(--line)',
          color: canSync ? 'var(--on-primary)' : 'var(--soft)',
          border: 'none',
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 600,
          cursor: canSync ? 'pointer' : 'not-allowed',
          transition: 'background 0.15s, transform 0.1s',
          letterSpacing: '0.01em',
          fontFamily: 'inherit',
        }}
        onMouseEnter={e => { if (canSync) (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary-hover)' }}
        onMouseLeave={e => { if (canSync) (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary)' }}
      >
        {isSyncing ? 'Syncing…' : 'Sync to Figma'}
      </button>

      <p style={{ fontSize: 11, color: 'var(--line-2)', textAlign: 'center', marginTop: 14, lineHeight: 1.6 }}>
        Get your API key from{' '}
        <a href="https://uisqueezy.com" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
          UISqueezy
        </a>
      </p>
    </div>
  )
}
