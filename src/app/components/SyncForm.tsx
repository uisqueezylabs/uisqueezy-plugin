/*
 * -----------------------------------------------------------------
 * Copyright © 2026 Anystation Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import React, { useState } from 'react'
import type { SyncMessage } from '../types'

interface Props {
  onSync: (msg: SyncMessage) => void
  isSyncing: boolean
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '7px 10px',
  border: '1px solid #e6e6e6',
  borderRadius: 6,
  fontSize: 12,
  color: '#1a1a1a',
  outline: 'none',
  transition: 'border-color 0.15s',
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

export default function SyncForm({ onSync, isSyncing }: Props) {
  const [apiKey, setApiKey] = useState('')
  const [projectId, setProjectId] = useState('')
  const [baseUrl, setBaseUrl] = useState('https://api.uisqueezy.com')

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
      <label style={labelStyle}>API Key</label>
      <input
        style={inputStyle}
        type="password"
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
        placeholder="uisq_live_xxxxxxxxxxxx"
        disabled={isSyncing}
      />

      <label style={labelStyle}>Project ID</label>
      <input
        style={inputStyle}
        type="text"
        value={projectId}
        onChange={(e) => setProjectId(e.target.value)}
        placeholder="83cfd277-7fb4-43ef-81cb-..."
        disabled={isSyncing}
      />

      <label style={labelStyle}>API URL</label>
      <input
        style={inputStyle}
        type="text"
        value={baseUrl}
        onChange={(e) => setBaseUrl(e.target.value)}
        placeholder="https://api.uisqueezy.com"
        disabled={isSyncing}
      />

      <button
        onClick={handleSubmit}
        disabled={isSyncing || !apiKey || !projectId || !baseUrl}
        style={{
          width: '100%',
          padding: '9px',
          background: isSyncing ? '#bbb' : '#7F77DD',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          fontSize: 13,
          fontWeight: 500,
          cursor: isSyncing ? 'not-allowed' : 'pointer',
          transition: 'background 0.15s',
          marginTop: 4,
        }}
      >
        {isSyncing ? 'Syncing...' : 'Sync tokens to Figma'}
      </button>
    </div>
  )
}