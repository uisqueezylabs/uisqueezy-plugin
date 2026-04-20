import React from 'react'
import { useState } from 'react'
import type { ColorEntry } from '../types'
import { ChevronIcon } from './Icons'

interface ColorGroupProps {
  label: string
  color: string
  entries: ColorEntry[]
  copiedHex: string | null
  onCopy: (hex: string) => void
  indent?: boolean
}

export function ColorGroup({ label, color, entries, copiedHex, onCopy, indent = false }: ColorGroupProps) {
  const [open, setOpen] = useState(true)

  return (
    <div style={{ borderBottom: '1px solid #f3f4f6' }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 8,
        padding: indent ? '7px 12px 7px 20px' : '8px 12px',
        background: 'none', border: 'none',
        cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
      }}>
        {indent && <div style={{ width: 2, height: 14, borderRadius: 2, background: color, flexShrink: 0, opacity: 0.5 }} />}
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
              padding: indent ? '4px 12px 4px 32px' : '4px 12px 4px 24px',
              background: 'none', border: 'none',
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