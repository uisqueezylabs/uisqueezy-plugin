import React from 'react'
import { useState } from 'react'
import type { VariableItem } from '../types'
import { ChevronIcon } from './Icons'

interface VariableGroupProps {
  label: string
  color: string
  items: VariableItem[]
  copiedValue: string | null
  onCopy: (val: string) => void
}

export function VariableGroup({ label, color, items, copiedValue, onCopy }: VariableGroupProps) {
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