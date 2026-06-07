import React, { useState } from 'react'
import type { TokenResponse, ColorEntry } from '../types'

interface Props { tokens: TokenResponse }

const GROUPS: { key: keyof TokenResponse; label: string; color: string; bg: string }[] = [
  { key: 'palette',      label: 'Primary', color: 'var(--accent)', bg: 'var(--accent-2)' },
  { key: 'successColor', label: 'Success', color: 'var(--moss)', bg: 'var(--moss-soft)' },
  { key: 'warnColor',    label: 'Warning', color: 'var(--sun)', bg: 'var(--accent-2)' },
  { key: 'infoColor',    label: 'Info',    color: 'var(--moss)', bg: 'var(--moss-soft)' },
  { key: 'errorColor',   label: 'Error',   color: 'var(--accent)', bg: 'var(--accent-2)' },
]

function ColorRow({ entry, label }: { entry: ColorEntry; label: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(entry.hex).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <div
      onClick={handleCopy}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '5px 8px',
        borderRadius: 7,
        cursor: 'pointer',
        transition: 'background 0.1s',
      }}
      onMouseEnter={e => (e.currentTarget.style.background = 'var(--paper-2)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      <div style={{
        width: 26, height: 26,
        borderRadius: 6,
        background: entry.hex,
        border: '1px solid var(--swatch-border)',
        flexShrink: 0,
        boxShadow: '0 1px 3px var(--shadow-soft)',
      }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--ink)' }}>
          {label}/{entry.number}
        </div>
        <div style={{ fontSize: 10, color: 'var(--soft)', fontFamily: 'SF Mono, Monaco, monospace' }}>
          {entry.hex}
        </div>
      </div>
      <div style={{ fontSize: 10, color: 'var(--line-2)', fontFamily: 'SF Mono, Monaco, monospace', flexShrink: 0 }}>
        {copied
          ? <span style={{ color: 'var(--moss)', fontWeight: 600 }}>Copied!</span>
          : `${entry.hsl.h}° ${entry.hsl.s}% ${entry.hsl.l}%`
        }
      </div>
    </div>
  )
}

export default function TokensView({ tokens }: Props) {
  const [activeKey, setActiveKey] = useState<keyof TokenResponse>('palette')

  const activeGroup = GROUPS.find(g => g.key === activeKey)!
  const activeEntries = tokens[activeKey] as ColorEntry[]

  const total = GROUPS.reduce((acc, g) => acc + (tokens[g.key] as ColorEntry[]).length, 0)

  return (
    <div>
      {/* Özet */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 12px',
        background: 'var(--paper-2)',
        borderRadius: 8,
        marginBottom: 12,
        border: '1px solid var(--paper-3)',
      }}>
        <span style={{ fontSize: 11, color: 'var(--mid)' }}>Total variables</span>
        <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', letterSpacing: '-0.02em' }}>{total}</span>
      </div>

      {/* Grup sekmeleri */}
      <div style={{ display: 'flex', gap: 5, marginBottom: 10, flexWrap: 'wrap' }}>
        {GROUPS.map(group => {
          const entries = tokens[group.key] as ColorEntry[]
          const isActive = activeKey === group.key
          return (
            <button
              key={group.key}
              onClick={() => setActiveKey(group.key)}
              style={{
                padding: '4px 10px',
                borderRadius: 20,
                border: isActive ? 'none' : `1px solid var(--line)`,
                background: isActive ? group.color : 'transparent',
                color: isActive ? 'var(--on-primary)' : 'var(--mid)',
                fontSize: 11,
                fontWeight: isActive ? 600 : 400,
                cursor: 'pointer',
                transition: 'all 0.15s',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontFamily: 'inherit',
              }}
            >
              <span style={{
                width: 6, height: 6,
                borderRadius: '50%',
                background: isActive ? 'var(--hero-text-muted)' : group.color,
                display: 'inline-block',
              }} />
              {group.label}
              <span style={{ opacity: 0.75 }}>{entries.length}</span>
            </button>
          )
        })}
      </div>

      {/* Liste */}
      <div style={{
        border: '1px solid var(--paper-3)',
        borderRadius: 10,
        overflow: 'hidden',
        background: 'var(--bg)',
      }}>
        <div style={{
          padding: '7px 10px',
          fontSize: 10,
          fontWeight: 600,
          color: 'var(--soft)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          borderBottom: '1px solid var(--paper-3)',
          background: 'var(--bg)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span>{activeGroup.label}</span>
          <span>{activeEntries.length} variables</span>
        </div>
        <div style={{ padding: '4px' }}>
          {activeEntries.map(entry => (
            <ColorRow key={entry.number} entry={entry} label={activeGroup.label} />
          ))}
        </div>
      </div>

      <p style={{ fontSize: 10, color: 'var(--line-2)', textAlign: 'center', marginTop: 10 }}>
        Click any color to copy hex value
      </p>
    </div>
  )
}
