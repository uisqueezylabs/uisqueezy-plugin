import React, { useState, useEffect } from 'react'
import type { SyncMessage, UIMessage, TokenResponse, VariableItem } from './types'

// ─── Types ───────────────────────────────────────────────────────────────────

type Screen = 'home' | 'variables' | 'settings'
type StatusType = 'idle' | 'syncing' | 'success' | 'error'

interface Config {
  apiKey: string
  projectId: string
  baseUrl: string
  projectName?: string
}

interface ColorEntry {
  hex: string
  number: number
  hsl: { h: number; s: number; l: number }
}

// ─── Icons ───────────────────────────────────────────────────────────────────

const Logo = () => (
  <svg width="20" height="20" viewBox="0 0 38 57" fill="none">
    <path d="M19 28.5A9.5 9.5 0 1 1 19 9.5a9.5 9.5 0 0 1 0 19z" fill="#1ABCFE"/>
    <path d="M9.5 47.5A9.5 9.5 0 0 1 19 38v9.5A9.5 9.5 0 0 1 9.5 57z" fill="#0ACF83"/>
    <path d="M9.5 28.5H19V9.5H9.5a9.5 9.5 0 0 0 0 19z" fill="#FF7262"/>
    <path d="M19 9.5H28.5a9.5 9.5 0 0 0 0-19H19V9.5z" fill="#F24E1E"/>
    <path d="M28.5 28.5A9.5 9.5 0 0 0 19 19v19a9.5 9.5 0 0 0 9.5-9.5z" fill="#A259FF"/>
  </svg>
)

const HomeIcon = ({ active }: { active: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={active ? '#6C63FF' : '#9ca3af'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
)

const VariablesIcon = ({ active }: { active: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={active ? '#6C63FF' : '#9ca3af'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
  </svg>
)

const SettingsIcon = ({ active }: { active: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={active ? '#6C63FF' : '#9ca3af'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
  </svg>
)

const SyncIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
  </svg>
)

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
    style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}>
    <polyline points="9 18 15 12 9 6"/>
  </svg>
)

// ─── Collection Groups config ─────────────────────────────────────────────────

const COLOR_GROUPS: { key: keyof TokenResponse; label: string; color: string }[] = [
  { key: 'palette',      label: 'Primary', color: '#6C63FF' },
  { key: 'successColor', label: 'Success', color: '#16a34a' },
  { key: 'warnColor',    label: 'Warning', color: '#d97706' },
  { key: 'infoColor',    label: 'Info',    color: '#0284c7' },
  { key: 'errorColor',   label: 'Error',   color: '#dc2626' },
]

// ─── Color Collection ─────────────────────────────────────────────────────────

function ColorGroup({ label, color, entries, copiedHex, onCopy }: {
  label: string; color: string
  entries: ColorEntry[]; copiedHex: string | null; onCopy: (hex: string) => void
}) {
  const [open, setOpen] = useState(true)

  return (
    <div style={{ borderBottom: '1px solid #f3f4f6' }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 8,
        padding: '8px 12px', background: 'none', border: 'none',
        cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
      }}>
        <div style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }} />
        <span style={{ fontSize: 11, fontWeight: 600, color: '#374151', flex: 1 }}>{label}</span>
        <span style={{ fontSize: 10, color: '#9ca3af', background: '#f3f4f6', borderRadius: 10, padding: '1px 6px', marginRight: 4 }}>
          {entries.length}
        </span>
        <ChevronIcon open={open} />
      </button>
      {open && (
        <div style={{ paddingBottom: 4 }}>
          {entries.map(entry => (
            <button key={entry.number} onClick={() => onCopy(entry.hex)} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '4px 12px 4px 24px', background: 'none', border: 'none',
              cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', transition: 'background 0.1s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <div style={{ width: 22, height: 22, borderRadius: 5, background: entry.hex, border: '1px solid rgba(0,0,0,0.07)', flexShrink: 0 }} />
              <span style={{ fontSize: 11, color: '#374151', flex: 1 }}>{label}/{entry.number}</span>
              <span style={{ fontSize: 10, color: copiedHex === entry.hex ? '#16a34a' : '#9ca3af', fontFamily: 'monospace', fontWeight: copiedHex === entry.hex ? 600 : 400, flexShrink: 0 }}>
                {copiedHex === entry.hex ? 'Copied!' : entry.hex}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Generic Variable Collection ─────────────────────────────────────────────

function VariableGroup({ label, color, items, copiedValue, onCopy }: {
  label: string; color: string
  items: VariableItem[]; copiedValue: string | null; onCopy: (val: string) => void
}) {
  const [open, setOpen] = useState(true)
  if (!items || !items.length) return null

  return (
    <div style={{ borderBottom: '1px solid #f3f4f6' }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 8,
        padding: '8px 12px', background: 'none', border: 'none',
        cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
      }}>
        <div style={{ width: 7, height: 7, borderRadius: 2, background: color, flexShrink: 0 }} />
        <span style={{ fontSize: 11, fontWeight: 600, color: '#374151', flex: 1 }}>{label}</span>
        <span style={{ fontSize: 10, color: '#9ca3af', background: '#f3f4f6', borderRadius: 10, padding: '1px 6px', marginRight: 4 }}>
          {items.length}
        </span>
        <ChevronIcon open={open} />
      </button>
      {open && (
        <div style={{ paddingBottom: 4 }}>
          {items.map(item => (
            <button key={item.name} onClick={() => onCopy(item.value)} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '4px 12px 4px 24px', background: 'none', border: 'none',
              cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', transition: 'background 0.1s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <span style={{ fontSize: 11, color: '#374151', flex: 1, fontFamily: 'monospace' }}>{item.name}</span>
              <span style={{ fontSize: 10, color: copiedValue === item.value ? '#16a34a' : '#9ca3af', fontFamily: 'monospace', fontWeight: copiedValue === item.value ? 600 : 400, flexShrink: 0 }}>
                {copiedValue === item.value ? 'Copied!' : item.value}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Variables Screen ─────────────────────────────────────────────────────────

function VariablesScreen({ tokens, onCopy, copiedValue }: {
  tokens: TokenResponse | null
  onCopy: (val: string) => void
  copiedValue: string | null
}) {
  if (!tokens) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 8, padding: 24 }}>
        <div style={{ fontSize: 32, opacity: 0.15 }}>◈</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>No variables yet</div>
        <div style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center', lineHeight: 1.6 }}>
          Run a sync from the Home screen to populate your design tokens.
        </div>
      </div>
    )
  }

  // Toplam sayım
  const colorTotal = COLOR_GROUPS.reduce((acc, g) => acc + (tokens[g.key] as ColorEntry[]).length, 0)
  const typoTotal = tokens.typography
    ? 2 + (tokens.typography.base?.length || 0) + (tokens.typography.fontSizeHeading?.length || 0) +
      (tokens.typography.fontSizeBody?.length || 0) + (tokens.typography.letterSpacing?.length || 0) +
      (tokens.typography.lineHeight?.length || 0)
    : 0
  const radiiTotal = tokens.radii?.length || 0
  const spacingTotal = tokens.spacing?.length || 0
  const total = colorTotal + typoTotal + radiiTotal + spacingTotal

  // Typography items birleştir
  const typoItems: VariableItem[] = tokens.typography ? [
    { name: 'font-family/body',    value: tokens.typography.fontFamilyBody },
    { name: 'font-family/heading', value: tokens.typography.fontFamilyHeading },
    ...(tokens.typography.base || []),
    ...(tokens.typography.fontSizeHeading || []),
    ...(tokens.typography.fontSizeBody || []),
    ...(tokens.typography.letterSpacing || []),
    ...(tokens.typography.lineHeight || []),
  ] : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Summary */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', borderBottom: '1px solid #f3f4f6', background: '#fafafa', flexShrink: 0 }}>
        <span style={{ fontSize: 11, color: '#6b7280' }}>All collections</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>{total} variables</span>
      </div>

      {/* Scrollable list */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {/* Color groups */}
        {COLOR_GROUPS.map(group => (
          <ColorGroup
            key={group.key}
            label={group.label}
            color={group.color}
            entries={tokens[group.key] as ColorEntry[]}
            copiedHex={copiedValue}
            onCopy={onCopy}
          />
        ))}

        {/* Typography */}
        {typoItems.length > 0 && (
          <VariableGroup
            label="Typography"
            color="#8B5CF6"
            items={typoItems}
            copiedValue={copiedValue}
            onCopy={onCopy}
          />
        )}

        {/* Border Radius */}
        {tokens.radii && tokens.radii.length > 0 && (
          <VariableGroup
            label="Border Radius"
            color="#D85A30"
            items={tokens.radii}
            copiedValue={copiedValue}
            onCopy={onCopy}
          />
        )}

        {/* Spacing */}
        {tokens.spacing && tokens.spacing.length > 0 && (
          <VariableGroup
            label="Spacing"
            color="#378ADD"
            items={tokens.spacing}
            copiedValue={copiedValue}
            onCopy={onCopy}
          />
        )}
      </div>

      <div style={{ padding: '7px 12px', borderTop: '1px solid #f3f4f6', fontSize: 10, color: '#d1d5db', textAlign: 'center', flexShrink: 0 }}>
        Click any row to copy value
      </div>
    </div>
  )
}

// ─── Home Screen ─────────────────────────────────────────────────────────────

function HomeScreen({ config, status, lastSynced, tokenCount, onSync, onGoVariables }: {
  config: Config; status: StatusType; lastSynced: string | null
  tokenCount: number; onSync: () => void; onGoVariables: () => void
}) {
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

      {/* Status */}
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

// ─── Settings Screen ──────────────────────────────────────────────────────────

function SettingsScreen({ config, onSave }: { config: Config; onSave: (c: Config) => void }) {
  const [apiKey, setApiKey]       = useState(config.apiKey)
  const [projectId, setProjectId] = useState(config.projectId)
  const [baseUrl, setBaseUrl]     = useState(config.baseUrl || 'http://localhost:5001')
  const [showKey, setShowKey]     = useState(false)
  const [saved, setSaved]         = useState(false)
  const [focused, setFocused]     = useState<string | null>(null)

  const inputStyle = (field: string): React.CSSProperties => ({
    width: '100%', padding: '8px 10px',
    border: `1px solid ${focused === field ? '#6C63FF' : '#e5e7eb'}`,
    boxShadow: focused === field ? '0 0 0 3px rgba(108,99,255,0.12)' : 'none',
    borderRadius: 8, fontSize: 12, color: '#111827',
    background: '#fff', outline: 'none', transition: 'all 0.15s', fontFamily: 'inherit',
  })

  const handleSave = () => {
    onSave({ ...config, apiKey: apiKey.trim(), projectId: projectId.trim(), baseUrl: baseUrl.trim() })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14, height: '100%', overflowY: 'auto' }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: -6 }}>Connection</div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', marginBottom: 5 }}>API Key</label>
        <div style={{ position: 'relative' }}>
          <input type={showKey ? 'text' : 'password'} value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="uisq_live_••••••••••••" style={{ ...inputStyle('apiKey'), paddingRight: 36 }} onFocus={() => setFocused('apiKey')} onBlur={() => setFocused(null)} />
          <button onClick={() => setShowKey(v => !v)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 13 }}>{showKey ? '○' : '●'}</button>
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', marginBottom: 5 }}>Project ID</label>
        <input type="text" value={projectId} onChange={e => setProjectId(e.target.value)} placeholder="83cfd277-7fb4-43ef-81cb-…" style={inputStyle('projectId')} onFocus={() => setFocused('projectId')} onBlur={() => setFocused(null)} />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', marginBottom: 5 }}>API URL</label>
        <input type="text" value={baseUrl} onChange={e => setBaseUrl(e.target.value)} placeholder="http://localhost:5001" style={inputStyle('baseUrl')} onFocus={() => setFocused('baseUrl')} onBlur={() => setFocused(null)} />
        <p style={{ fontSize: 10, color: '#9ca3af', marginTop: 5 }}>Use http://localhost:5001 for local development.</p>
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

      <button onClick={handleSave} style={{ width: '100%', padding: '10px', background: saved ? '#16a34a' : '#6C63FF', color: '#fff', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.2s' }}>
        {saved ? '✓ Saved' : 'Save settings'}
      </button>
    </div>
  )
}

// ─── Sidebar Nav ─────────────────────────────────────────────────────────────

function NavItem({ icon, label, active, onClick, badge }: {
  icon: React.ReactNode; label: string; active: boolean; onClick: () => void; badge?: number
}) {
  return (
    <button onClick={onClick} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '10px 0', width: '100%', background: 'none', border: 'none', cursor: 'pointer', position: 'relative' }}>
      {active && <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: 2, height: 24, background: '#6C63FF', borderRadius: '0 2px 2px 0' }} />}
      <div style={{ width: 32, height: 32, borderRadius: 8, background: active ? '#eef2ff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s', position: 'relative' }}>
        {icon}
        {badge !== undefined && badge > 0 && (
          <div style={{ position: 'absolute', top: -2, right: -2, background: '#6C63FF', color: '#fff', fontSize: 8, fontWeight: 700, borderRadius: 10, padding: '1px 4px', lineHeight: 1.4 }}>{badge}</div>
        )}
      </div>
      <span style={{ fontSize: 9, color: active ? '#6C63FF' : '#9ca3af', fontWeight: active ? 600 : 400 }}>{label}</span>
    </button>
  )
}

// ─── App Root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen]         = useState<Screen>('home')
  const [status, setStatus]         = useState<StatusType>('idle')
  const [tokens, setTokens]         = useState<TokenResponse | null>(null)
  const [lastSynced, setLastSynced] = useState<string | null>(null)
  const [copiedValue, setCopiedValue] = useState<string | null>(null)
  const [config, setConfig]         = useState<Config>({
    apiKey: '', projectId: '', baseUrl: 'http://localhost:5001', projectName: '',
  })

  const tokenCount = tokens ? (
    tokens.palette.length + tokens.successColor.length +
    tokens.warnColor.length + tokens.infoColor.length + tokens.errorColor.length +
    (tokens.radii?.length || 0) + (tokens.spacing?.length || 0) +
    (tokens.typography ? 2 + (tokens.typography.base?.length || 0) +
      (tokens.typography.fontSizeHeading?.length || 0) + (tokens.typography.fontSizeBody?.length || 0) +
      (tokens.typography.letterSpacing?.length || 0) + (tokens.typography.lineHeight?.length || 0) : 0)
  ) : 0

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data.pluginMessage as UIMessage
      if (!msg) return

      if (msg.type === 'init') {
        setConfig(prev => ({
          ...prev,
          projectId:   msg.projectId || prev.projectId,
          apiKey:      msg.apiKey    || prev.apiKey,
          projectName: msg.projectName || prev.projectName,
        }))
        return
      }
      if (msg.type === 'progress') return
      if (msg.type === 'success') {
        setStatus('success')
        setTokens(msg.tokens)
        if (msg.tokens.projectName) {
          setConfig(prev => ({ ...prev, projectName: msg.tokens.projectName }))
        }
        const now = new Date()
        const minutes = now.getMinutes()
        const paddedMinutes = minutes < 10 ? '0' + minutes : minutes.toString()
        setLastSynced(`${now.getHours()}:${paddedMinutes}`)
      } else if (msg.type === 'error') {
        setStatus('error')
      }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  const handleCopy = (val: string) => {
    setCopiedValue(val)
    setTimeout(() => setCopiedValue(null), 1500)
    parent.postMessage({ pluginMessage: { type: 'copy', text: val } }, '*')
  }

  const handleSync = () => {
    if (!config.apiKey || !config.projectId) return
    setStatus('syncing')
    const msg: SyncMessage = { type: 'sync', apiKey: config.apiKey, projectId: config.projectId, baseUrl: config.baseUrl }
    parent.postMessage({ pluginMessage: msg }, '*')
  }

  const screenTitle: Record<Screen, string> = { home: 'UISqueezy', variables: 'Variables', settings: 'Settings' }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: "'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", background: '#fff', WebkitFontSmoothing: 'antialiased' }}>

      {/* Sidebar */}
      <div style={{ width: 56, flexShrink: 0, borderRight: '1px solid #f3f4f6', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 12, background: '#fafafa' }}>
        <div style={{ marginBottom: 16, padding: '4px 0' }}><Logo /></div>
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <NavItem icon={<HomeIcon active={screen === 'home'} />} label="Home" active={screen === 'home'} onClick={() => setScreen('home')} />
          <NavItem icon={<VariablesIcon active={screen === 'variables'} />} label="Vars" active={screen === 'variables'} onClick={() => setScreen('variables')} badge={tokenCount || undefined} />
        </div>
        <div style={{ flex: 1 }} />
        <NavItem icon={<SettingsIcon active={screen === 'settings'} />} label="Settings" active={screen === 'settings'} onClick={() => setScreen('settings')} />
        <div style={{ height: 8 }} />
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '10px 14px 9px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#111827', letterSpacing: '-0.01em' }}>{screenTitle[screen]}</span>
          {screen === 'home' && tokenCount > 0 && (
            <span style={{ background: '#eef2ff', color: '#6C63FF', fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 20 }}>{tokenCount} synced</span>
          )}
        </div>

        <div style={{ flex: 1, overflow: 'hidden' }}>
          {screen === 'home' && <HomeScreen config={config} status={status} lastSynced={lastSynced} tokenCount={tokenCount} onSync={handleSync} onGoVariables={() => setScreen('variables')} />}
          {screen === 'variables' && <VariablesScreen tokens={tokens} onCopy={handleCopy} copiedValue={copiedValue} />}
          {screen === 'settings' && <SettingsScreen config={config} onSave={setConfig} />}
        </div>
      </div>
    </div>
  )
}