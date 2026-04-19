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
  color: '#6b7280',
  marginBottom: 5,
}

const input: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  border: '1px solid #e5e7eb',
  borderRadius: 8,
  fontSize: 12,
  color: '#111827',
  background: '#fff',
  outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s',
  marginBottom: 14,
  fontFamily: 'inherit',
}

export default function SyncForm({ onSync, isSyncing, initialProjectId = '', initialApiKey = '' }: Props) {
  const [apiKey, setApiKey]       = useState(initialApiKey)
  const [projectId, setProjectId] = useState(initialProjectId)
  const [baseUrl, setBaseUrl]     = useState('http://localhost:5001')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  useEffect(() => {
    if (initialProjectId) setProjectId(initialProjectId)
    if (initialApiKey)   setApiKey(initialApiKey)
  }, [initialProjectId, initialApiKey])

  const isAutoFilled = !!initialProjectId && !!initialApiKey
  const canSync = !!apiKey && !!projectId && !!baseUrl && !isSyncing

  const handleSubmit = () => {
    if (!canSync) return
    onSync({ type: 'sync', apiKey: apiKey.trim(), projectId: projectId.trim(), baseUrl: baseUrl.trim() })
  }

  const focusStyle = (field: string): React.CSSProperties => ({
    ...input,
    borderColor: focusedField === field ? '#6C63FF' : '#e5e7eb',
    boxShadow: focusedField === field ? '0 0 0 3px rgba(108,99,255,0.1)' : 'none',
  })

  return (
    <div>
      {isAutoFilled && (
        <div style={{
          background: '#eef2ff',
          border: '1px solid #c7d2fe',
          borderRadius: 8,
          padding: '8px 12px',
          fontSize: 11,
          color: '#4338ca',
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

      {/* Advanced */}
      <button
        onClick={() => setShowAdvanced(v => !v)}
        style={{
          background: 'none', border: 'none', padding: 0,
          fontSize: 11, color: '#9ca3af', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 4, marginBottom: 14,
        }}
      >
        <span style={{
          display: 'inline-block',
          transition: 'transform 0.15s',
          transform: showAdvanced ? 'rotate(90deg)' : 'rotate(0deg)',
          fontSize: 9,
        }}>▶</span>
        Advanced settings
      </button>

      {showAdvanced && (
        <div style={{ marginBottom: 14 }}>
          <label style={label}>API URL</label>
          <input
            style={focusStyle('baseUrl')}
            type="text"
            value={baseUrl}
            placeholder="http://localhost:5001"
            disabled={isSyncing}
            onChange={e => setBaseUrl(e.target.value)}
            onFocus={() => setFocusedField('baseUrl')}
            onBlur={() => setFocusedField(null)}
          />
          {isAutoFilled && (
            <>
              <label style={label}>Project ID</label>
              <input
                style={{ ...focusStyle('projectId2'), color: '#9ca3af' }}
                type="text"
                value={projectId}
                disabled={isSyncing}
                onChange={e => setProjectId(e.target.value)}
                onFocus={() => setFocusedField('projectId2')}
                onBlur={() => setFocusedField(null)}
              />
            </>
          )}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!canSync}
        style={{
          width: '100%',
          padding: '10px',
          background: canSync ? '#6C63FF' : '#e5e7eb',
          color: canSync ? '#fff' : '#9ca3af',
          border: 'none',
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 600,
          cursor: canSync ? 'pointer' : 'not-allowed',
          transition: 'background 0.15s, transform 0.1s',
          letterSpacing: '0.01em',
          fontFamily: 'inherit',
        }}
        onMouseEnter={e => { if (canSync) (e.currentTarget as HTMLButtonElement).style.background = '#5b52e8' }}
        onMouseLeave={e => { if (canSync) (e.currentTarget as HTMLButtonElement).style.background = '#6C63FF' }}
      >
        {isSyncing ? 'Syncing…' : 'Sync to Figma'}
      </button>

      <p style={{ fontSize: 11, color: '#d1d5db', textAlign: 'center', marginTop: 14, lineHeight: 1.6 }}>
        Get your API key from{' '}
        <a href="https://uisqueezy.com" style={{ color: '#6C63FF', textDecoration: 'none' }}>
          UISqueezy
        </a>
      </p>
    </div>
  )
}