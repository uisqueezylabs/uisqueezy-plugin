// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React, { useState } from 'react'
import type { TokenResponse, ColorEntry } from '../types'

interface Props {
  tokens: TokenResponse
}

const GROUPS: { key: keyof TokenResponse; label: string; color: string }[] = [
  { key: 'palette',      label: 'Primary', color: '#7F77DD' },
  { key: 'successColor', label: 'Success', color: '#1D9E75' },
  { key: 'warnColor',    label: 'Warning', color: '#BA7517' },
  { key: 'infoColor',    label: 'Info',    color: '#378ADD' },
  { key: 'errorColor',   label: 'Error',   color: '#E24B4A' },
]

function ColorRow({ entry, collectionName }: { entry: ColorEntry; collectionName: string }) {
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
        padding: '6px 8px',
        borderRadius: 6,
        cursor: 'pointer',
        transition: 'background 0.1s',
      }}
      onMouseEnter={e => (e.currentTarget.style.background = '#f5f5f5')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      {/* Renk swatch */}
      <div style={{
        width: 28,
        height: 28,
        borderRadius: 6,
        background: entry.hex,
        border: '1px solid rgba(0,0,0,0.08)',
        flexShrink: 0,
      }} />

      {/* İsim ve hex */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 500, color: '#1a1a1a' }}>
          {collectionName}/{entry.number}
        </div>
        <div style={{ fontSize: 10, color: '#999', fontFamily: 'monospace' }}>
          {entry.hex}
        </div>
      </div>

      {/* HSL */}
      <div style={{ fontSize: 10, color: '#bbb', fontFamily: 'monospace', flexShrink: 0 }}>
        {copied ? (
          <span style={{ color: '#1D9E75' }}>Copied!</span>
        ) : (
          `${entry.hsl.h}° ${entry.hsl.s}% ${entry.hsl.l}%`
        )}
      </div>
    </div>
  )
}

export default function TokensView({ tokens }: Props) {
  const [activeGroup, setActiveGroup] = useState<keyof TokenResponse>('palette')

  const activeEntries = tokens[activeGroup] as ColorEntry[]
  const activeLabel = GROUPS.find(g => g.key === activeGroup)?.label ?? ''

  const totalCount = GROUPS.reduce((acc, g) => {
    const entries = tokens[g.key] as ColorEntry[]
    return acc + entries.length
  }, 0)

  return (
    <div>
      {/* Özet */}
      <div style={{
        background: '#f8f8f8',
        borderRadius: 8,
        padding: '10px 12px',
        marginBottom: 12,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontSize: 11, color: '#737373' }}>Toplam variable</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>{totalCount}</span>
      </div>

      {/* Grup sekmeleri */}
      <div style={{
        display: 'flex',
        gap: 4,
        marginBottom: 8,
        flexWrap: 'wrap',
      }}>
        {GROUPS.map(group => {
          const entries = tokens[group.key] as ColorEntry[]
          const isActive = activeGroup === group.key
          return (
            <button
              key={group.key}
              onClick={() => setActiveGroup(group.key)}
              style={{
                padding: '4px 10px',
                borderRadius: 20,
                border: isActive ? 'none' : '1px solid #e6e6e6',
                background: isActive ? group.color : 'transparent',
                color: isActive ? '#fff' : '#737373',
                fontSize: 11,
                fontWeight: isActive ? 500 : 400,
                cursor: 'pointer',
                transition: 'all 0.15s',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: isActive ? 'rgba(255,255,255,0.7)' : group.color,
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              {group.label}
              <span style={{ opacity: 0.7 }}>{entries.length}</span>
            </button>
          )
        })}
      </div>

      {/* Renk listesi */}
      <div style={{
        border: '1px solid #f0f0f0',
        borderRadius: 8,
        overflow: 'hidden',
      }}>
        <div style={{
          padding: '8px 8px 4px',
          fontSize: 10,
          fontWeight: 500,
          color: '#bbb',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          borderBottom: '1px solid #f0f0f0',
        }}>
          {activeLabel} · {activeEntries.length} variable
        </div>
        <div style={{ padding: '4px' }}>
          {activeEntries.map(entry => (
            <ColorRow
              key={entry.number}
              entry={entry}
              collectionName={activeLabel}
            />
          ))}
        </div>
      </div>

      <p style={{ fontSize: 10, color: '#ccc', textAlign: 'center', marginTop: 10 }}>
        Renk kutusuna tıklayarak hex değerini kopyalayabilirsiniz.
      </p>
    </div>
  )
}