/*
 * -----------------------------------------------------------------
 * Copyright © 2026 Anystation Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import React, { useState, useEffect } from 'react'
import SyncForm from './components/SyncForm'
import StatusMessage from './components/StatusMessage'
import type { SyncMessage, UIMessage } from './types'

type StatusType = 'success' | 'error' | 'progress' | null

export default function App() {
  const [isSyncing, setIsSyncing] = useState(false)
  const [statusType, setStatusType] = useState<StatusType>(null)
  const [statusMessage, setStatusMessage] = useState('')

  // Plugin'den gelen mesajları dinle
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data.pluginMessage as UIMessage
      if (!msg) return

      if (msg.type === 'progress') {
        setStatusType('progress')
        setStatusMessage(msg.message)
        return
      }

      setIsSyncing(false)

      if (msg.type === 'success') {
        setStatusType('success')
        setStatusMessage(`${msg.count} variable başarıyla Figma'ya eklendi.`)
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

  return (
    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 0 }}>

      {/* Logo ve başlık */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <svg width="32" height="32" viewBox="0 0 38 57" fill="none">
          <path d="M19 28.5A9.5 9.5 0 1 1 19 9.5a9.5 9.5 0 0 1 0 19z" fill="#1ABCFE" />
          <path d="M9.5 47.5A9.5 9.5 0 0 1 19 38v9.5A9.5 9.5 0 0 1 9.5 57z" fill="#0ACF83" />
          <path d="M9.5 28.5H19V9.5H9.5a9.5 9.5 0 0 0 0 19z" fill="#FF7262" />
          <path d="M19 9.5H28.5a9.5 9.5 0 0 0 0-19H19V9.5z" fill="#F24E1E" />
          <path d="M28.5 28.5A9.5 9.5 0 0 0 19 19v19a9.5 9.5 0 0 0 9.5-9.5z" fill="#A259FF" />
        </svg>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>
            UISqueezy Sync
          </div>
          <div style={{ fontSize: 11, color: '#737373', marginTop: 1 }}>
            Design token synchronization
          </div>
        </div>
      </div>

      {/* Form */}
      <SyncForm onSync={handleSync} isSyncing={isSyncing} />

      {/* Durum mesajı */}
      <StatusMessage type={statusType} message={statusMessage} />

      {/* Divider */}
      <div style={{
        borderTop: '1px solid #f0f0f0',
        margin: '16px 0 12px',
      }} />

      {/* Bilgi metni */}
      <p style={{ fontSize: 11, color: '#999', lineHeight: 1.6 }}>
        API key'inizi{' '}
        <a
          href="https://uisqueezy.com"
          style={{ color: '#7F77DD', textDecoration: 'none' }}
        >
          UISqueezy
        </a>{' '}
        hesabınızdan alabilirsiniz. Project ID'yi proje URL'inden kopyalayın.
      </p>

    </div>
  )
}