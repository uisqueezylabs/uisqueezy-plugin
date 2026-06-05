import React from 'react'
import { useState } from 'react'
import type { Config } from '../types'

interface SettingsScreenProps {
  config: Config
  onSave: (c: Config) => void
  onSaveAndSync: (c: Config) => void
  onDisconnect: () => void
}

export function SettingsScreen({ config, onSave, onSaveAndSync, onDisconnect }: SettingsScreenProps) {
  const [apiKey, setApiKey]       = useState(config.apiKey)
  const [projectId, setProjectId] = useState(config.projectId)
  const [showKey, setShowKey]     = useState(false)
  const [saved, setSaved]         = useState(false)
  const [focused, setFocused]     = useState<string | null>(null)

  const isValid = apiKey.trim().length > 0 && projectId.trim().length > 0

  const inputStyle = (field: string): React.CSSProperties => ({
    width: '100%', padding: '8px 10px',
    border: `1px solid ${focused === field ? '#6C63FF' : '#e5e7eb'}`,
    boxShadow: focused === field ? '0 0 0 3px rgba(108,99,255,0.12)' : 'none',
    borderRadius: 8, fontSize: 12, color: '#111827',
    background: '#fff', outline: 'none', transition: 'all 0.15s', fontFamily: 'inherit',
  })

  const buildConfig = (): Config => {
    const nextProjectId = projectId.trim()

    return {
      ...config,
      apiKey:      apiKey.trim(),
      projectId:   nextProjectId,
      projectName: nextProjectId === config.projectId ? config.projectName : '',
    }
  }

  const handleSave = () => {
    onSave(buildConfig())
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleSaveAndSync = () => {
    onSaveAndSync(buildConfig())
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14, height: '100%', overflowY: 'auto' }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: -6 }}>Connection</div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', marginBottom: 5 }}>API Key</label>
        <div style={{ position: 'relative' }}>
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            placeholder="uisq_live_••••••••••••"
            style={{ ...inputStyle('apiKey'), paddingRight: 36 }}
            onFocus={() => setFocused('apiKey')}
            onBlur={() => setFocused(null)}
          />
          <button onClick={() => setShowKey(v => !v)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 13 }}>
            {showKey ? '○' : '●'}
          </button>
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', marginBottom: 5 }}>Project ID</label>
        <input
          type="text"
          value={projectId}
          onChange={e => setProjectId(e.target.value)}
          placeholder="83cfd277-7fb4-43ef-81cb-…"
          style={inputStyle('projectId')}
          onFocus={() => setFocused('projectId')}
          onBlur={() => setFocused(null)}
        />
      </div>

      <div style={{ background: '#f9fafb', borderRadius: 8, padding: 12, border: '1px solid #f3f4f6' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: 8 }}>How to get credentials</div>
        {['Open UISqueezy and go to your project', 'Navigate to Project Settings → Figma Plugin', 'Copy your Project ID and API Key'].map((step, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: i < 2 ? 6 : 0 }}>
            <span style={{ width: 16, height: 16, borderRadius: '50%', background: '#e5e7eb', fontSize: 9, fontWeight: 700, color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</span>
            <span style={{ fontSize: 11, color: '#6b7280', lineHeight: 1.4 }}>{step}</span>
          </div>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      {/* Primary CTA: Save & go sync */}
      <button
        onClick={handleSaveAndSync}
        disabled={!isValid}
        style={{
          width: '100%', padding: '11px',
          background: isValid ? '#6C63FF' : '#e5e7eb',
          color: isValid ? '#fff' : '#9ca3af',
          border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600,
          cursor: isValid ? 'pointer' : 'not-allowed',
          fontFamily: 'inherit', transition: 'background 0.2s',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          marginBottom: 8,
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
          <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
        </svg>
        Save & Sync
      </button>

      {/* Secondary: just save */}
      <button
        onClick={handleSave}
        disabled={!isValid}
        style={{
          width: '100%', padding: '9px',
          background: 'transparent',
          color: !isValid ? '#d1d5db' : saved ? '#16a34a' : '#6b7280',
          border: `1px solid ${saved ? '#bbf7d0' : '#e5e7eb'}`,
          borderRadius: 8, fontSize: 12, fontWeight: 500,
          cursor: isValid ? 'pointer' : 'not-allowed', fontFamily: 'inherit', transition: 'all 0.2s',
        }}
      >
        {saved ? 'Saved' : 'Save only'}
      </button>

      {(config.apiKey || config.projectId) && (
        <button
          onClick={() => {
            setApiKey('')
            setProjectId('')
            setSaved(false)
            onDisconnect()
          }}
          style={{
            width: '100%', padding: '9px',
            background: 'transparent',
            color: '#dc2626',
            border: '1px solid #fecaca',
            borderRadius: 8, fontSize: 12, fontWeight: 500,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          Disconnect project
        </button>
      )}
    </div>
  )
}
