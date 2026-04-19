// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React, { useState, useEffect } from 'react'
import type { SyncMessage } from '../types'

interface Props {
  onSync: (msg: SyncMessage) => void
  isSyncing: boolean
  initialProjectId?: string
  initialApiKey?: string
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '7px 10px',
  border: '1px solid #e6e6e6',
  borderRadius: 6,
  fontSize: 12,
  color: '#1a1a1a',
  outline: 'none',
  background: '#fff',
  marginBottom: 12,
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 500,
  color: '#737373',
  marginBottom: 4,
}

export default function SyncForm({ onSync, isSyncing, initialProjectId = '', initialApiKey = '' }: Props) {
  const [apiKey, setApiKey] = useState(initialApiKey)
  const [projectId, setProjectId] = useState(initialProjectId)
  // const [baseUrl, setBaseUrl] = useState('https://api.uisqueezy.com')
  const [baseUrl, setBaseUrl] = useState('http://localhost:5001')
  
  const [showAdvanced, setShowAdvanced] = useState(false)

  useEffect(() => {
    if (initialProjectId) setProjectId(initialProjectId)
    if (initialApiKey) setApiKey(initialApiKey)
  }, [initialProjectId, initialApiKey])

  const isAutoFilled = !!initialProjectId && !!initialApiKey

  const handleSubmit = () => {
    if (!apiKey.trim() || !projectId.trim() || !baseUrl.trim()) return
    onSync({
      type: 'sync',
      apiKey: apiKey.trim(),
      projectId: projectId.trim(),
      baseUrl: baseUrl.trim(),
    })
  }

  return (
    <div>
      {isAutoFilled && (
        <div style={{
          background: '#EEEDFE',
          borderRadius: 6,
          padding: '8px 12px',
          fontSize: 11,
          color: '#3C3489',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}>
          <span>✓</span>
          <span>UISqueezy projenize bağlandı. Sync butonuna basarak tokenları aktarabilirsiniz.</span>
        </div>
      )}

      <label style={labelStyle}>API Key</label>
      <input
        style={inputStyle}
        type="password"
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
        placeholder="uisq_live_xxxxxxxxxxxx"
        disabled={isSyncing}
      />

      {!isAutoFilled && (
        <>
          <label style={labelStyle}>Project ID</label>
          <input
            style={inputStyle}
            type="text"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            placeholder="83cfd277-7fb4-43ef-81cb-..."
            disabled={isSyncing}
          />
        </>
      )}

      {/* Advanced ayarlar */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        style={{
          background: 'none',
          border: 'none',
          fontSize: 11,
          color: '#999',
          cursor: 'pointer',
          padding: 0,
          marginBottom: showAdvanced ? 8 : 16,
        }}
      >
        {showAdvanced ? '▾' : '▸'} Advanced settings
      </button>

      {showAdvanced && (
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>API URL</label>
          <input
            style={inputStyle}
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://api.uisqueezy.com"
            disabled={isSyncing}
          />
          {isAutoFilled && (
            <>
              <label style={labelStyle}>Project ID</label>
              <input
                style={{ ...inputStyle, color: '#999' }}
                type="text"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                disabled={isSyncing}
              />
            </>
          )}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={isSyncing || !apiKey || !projectId || !baseUrl}
        style={{
          width: '100%',
          padding: '9px',
          background: isSyncing || !apiKey || !projectId ? '#bbb' : '#7F77DD',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          fontSize: 13,
          fontWeight: 500,
          cursor: isSyncing ? 'not-allowed' : 'pointer',
          transition: 'background 0.15s',
        }}
      >
        {isSyncing ? 'Syncing...' : 'Sync tokens to Figma'}
      </button>

      <p style={{ fontSize: 11, color: '#bbb', lineHeight: 1.6, marginTop: 12, textAlign: 'center' }}>
        API key'inizi{' '}
        <a href="https://uisqueezy.com" style={{ color: '#7F77DD', textDecoration: 'none' }}>
          UISqueezy
        </a>
        {' '}hesabınızdan alabilirsiniz.
      </p>
    </div>
  )
}