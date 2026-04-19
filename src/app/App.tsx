// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React, { useState, useEffect } from 'react'
import SyncForm from './components/SyncForm'
import StatusMessage from './components/StatusMessage'
import type { SyncMessage, UIMessage, TokenResponse } from './types'
import TokensView from './components/TokensView'

type Tab = 'sync' | 'tokens'
type StatusType = 'success' | 'error' | 'progress' | null

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('sync')
  const [isSyncing, setIsSyncing] = useState(false)
  const [statusType, setStatusType] = useState<StatusType>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [tokens, setTokens] = useState<TokenResponse | null>(null)
  const [initialProjectId, setInitialProjectId] = useState('')
  const [initialApiKey, setInitialApiKey] = useState('')

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data.pluginMessage as UIMessage
      if (!msg) return

      if (msg.type === 'init') {
        setInitialProjectId(msg.projectId)
        setInitialApiKey(msg.apiKey)
        return
      }

      if (msg.type === 'progress') {
        setStatusType('progress')
        setStatusMessage(msg.message)
        return
      }

      setIsSyncing(false)

      if (msg.type === 'success') {
        setStatusType('success')
        setStatusMessage(msg.count + ' variable başarıyla Figma\'ya eklendi.')
        setTokens(msg.tokens)
        // Sync başarılıysa Tokens sekmesine geç
        setTimeout(() => setActiveTab('tokens'), 800)
      } else if (msg.type === 'error') {
        setStatusType('error')
        setStatusMessage(msg.message)
      }
    }

    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  const handleSync = (msg: SyncMessage) => {
    setIsSyncing(true)
    setStatusType(null)
    setStatusMessage('')
    parent.postMessage({ pluginMessage: msg }, '*')
  }

  const tabStyle = (tab: Tab): React.CSSProperties => ({
    flex: 1,
    padding: '8px 0',
    background: 'none',
    border: 'none',
    borderBottom: activeTab === tab ? '2px solid #7F77DD' : '2px solid transparent',
    color: activeTab === tab ? '#7F77DD' : '#999',
    fontWeight: activeTab === tab ? 500 : 400,
    fontSize: 12,
    cursor: 'pointer',
    transition: 'all 0.15s',
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '16px 16px 12px',
        borderBottom: '1px solid #f0f0f0',
      }}>
        <svg width="28" height="28" viewBox="0 0 38 57" fill="none">
          <path d="M19 28.5A9.5 9.5 0 1 1 19 9.5a9.5 9.5 0 0 1 0 19z" fill="#1ABCFE" />
          <path d="M9.5 47.5A9.5 9.5 0 0 1 19 38v9.5A9.5 9.5 0 0 1 9.5 57z" fill="#0ACF83" />
          <path d="M9.5 28.5H19V9.5H9.5a9.5 9.5 0 0 0 0 19z" fill="#FF7262" />
          <path d="M19 9.5H28.5a9.5 9.5 0 0 0 0-19H19V9.5z" fill="#F24E1E" />
          <path d="M28.5 28.5A9.5 9.5 0 0 0 19 19v19a9.5 9.5 0 0 0 9.5-9.5z" fill="#A259FF" />
        </svg>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>UISqueezy Sync</div>
          <div style={{ fontSize: 11, color: '#999' }}>Design token synchronization</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid #f0f0f0',
        padding: '0 16px',
      }}>
        <button style={tabStyle('sync')} onClick={() => setActiveTab('sync')}>
          Sync
        </button>
        <button
          style={tabStyle('tokens')}
          onClick={() => setActiveTab('tokens')}
          disabled={!tokens}
        >
          Variables {tokens ? '(' + (
            tokens.palette.length +
            tokens.successColor.length +
            tokens.warnColor.length +
            tokens.infoColor.length +
            tokens.errorColor.length
          ) + ')' : ''}
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        {activeTab === 'sync' && (
          <>
            <SyncForm
              onSync={handleSync}
              isSyncing={isSyncing}
              initialProjectId={initialProjectId}
              initialApiKey={initialApiKey}
            />
            <StatusMessage type={statusType} message={statusMessage} />
          </>
        )}
        {activeTab === 'tokens' && tokens && (
          <TokensView tokens={tokens} />
        )}
      </div>

    </div>
  )
}