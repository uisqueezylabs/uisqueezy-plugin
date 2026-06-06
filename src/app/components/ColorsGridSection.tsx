import React from 'react'
import type { ColorEntry } from '../types'

interface ColorsGridSectionProps {
  groups: { key: string; label: string; color: string; entries: ColorEntry[] }[]
  copiedHex: string | null
  onCopy: (hex: string) => void
}

export function ColorsGridSection({ groups, copiedHex, onCopy }: ColorsGridSectionProps) {
  const totalCount = groups.reduce((acc, group) => acc + group.entries.length, 0)
  if (!totalCount) return null

  return (
    <div>
      {groups.filter(group => group.entries.length > 0).map(group => (
        <div key={group.key} style={{ borderBottom: '1px solid #f3f4f6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: '#f9fafb', borderBottom: '1px solid #f3f4f6' }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: group.color, flexShrink: 0 }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: '#374151', flex: 1 }}>{group.label}</span>
            <span style={{ fontSize: 10, color: '#9ca3af', background: '#f3f4f6', borderRadius: 10, padding: '1px 6px' }}>{group.entries.length}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(132px, 1fr))', gap: 8, padding: 12 }}>
            {group.entries.map(entry => {
              const copied = copiedHex === entry.hex

              return (
                <button
                  key={entry.number}
                  onClick={() => onCopy(entry.hex)}
                  style={{
                    minWidth: 0,
                    border: copied ? '1px solid #bbf7d0' : '1px solid #f3f4f6',
                    borderRadius: 8,
                    background: copied ? '#f0fdf4' : '#fff',
                    padding: 8,
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                  onMouseEnter={event => {
                    if (!copied) event.currentTarget.style.background = '#f9fafb'
                  }}
                  onMouseLeave={event => {
                    if (!copied) event.currentTarget.style.background = '#fff'
                  }}
                >
                  <span style={{ width: 28, height: 28, borderRadius: 6, background: entry.hex, border: '1px solid rgba(0,0,0,0.07)', flexShrink: 0 }} />
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {group.label}/{entry.number}
                    </span>
                    <span style={{ display: 'block', marginTop: 2, fontSize: 10, color: copied ? '#16a34a' : '#9ca3af', fontFamily: 'monospace', fontWeight: copied ? 700 : 400 }}>
                      {copied ? 'Copied!' : entry.hex}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
