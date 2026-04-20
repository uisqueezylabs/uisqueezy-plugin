import React from 'react'
import { useState } from 'react'
import type { VariableItem } from '../types'
import { ChevronIcon } from './Icons'

// ─── Token tiplerine göre görsel önizleme ─────────────────────────────────────

type VariableGroupKind = 'typography' | 'radius' | 'spacing' | 'generic'

function TokenPreview({ kind, item }: { kind: VariableGroupKind; item: VariableItem }) {
  const numVal = parseFloat(item.value)

  if (kind === 'typography') {
    const isFontFamily = item.name.includes('font-family')
    if (isFontFamily) {
      return (
        <div style={{
          width: 28, height: 28, borderRadius: 5, background: '#f3f4f6',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, fontFamily: item.value, fontSize: 13, fontWeight: 700, color: '#374151',
        }}>
          Aa
        </div>
      )
    }
    // Font size — harf büyüklüğüyle göster
    const clampedSize = Math.max(8, Math.min(numVal || 12, 20))
    return (
      <div style={{
        width: 28, height: 28, borderRadius: 5, background: '#f3f4f6',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, overflow: 'hidden',
      }}>
        <span style={{ fontSize: clampedSize, fontWeight: 600, color: '#374151', lineHeight: 1 }}>A</span>
      </div>
    )
  }

  if (kind === 'radius') {
    const clampedRadius = Math.max(0, Math.min(numVal || 4, 14))
    return (
      <div style={{
        width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <div style={{
          width: 20, height: 20,
          border: '2px solid #6C63FF',
          borderRadius: clampedRadius,
          background: 'rgba(108,99,255,0.08)',
        }} />
      </div>
    )
  }

  if (kind === 'spacing') {
    const clampedWidth = Math.max(2, Math.min(numVal || 8, 24))
    return (
      <div style={{
        width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <div style={{
          height: 8, width: clampedWidth,
          background: 'linear-gradient(90deg, #6C63FF 0%, #8B5CF6 100%)',
          borderRadius: 2,
        }} />
      </div>
    )
  }

  // generic fallback
  return (
    <div style={{
      width: 28, height: 28, borderRadius: 5, background: '#f3f4f6',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0, fontSize: 10, color: '#9ca3af', fontFamily: 'monospace',
    }}>
      {}
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

interface VariableGroupProps {
  label: string
  color: string
  kind: VariableGroupKind
  items: VariableItem[]
  copiedValue: string | null
  onCopy: (val: string) => void
  indent?: boolean
}

export function VariableGroup({ label, color, kind, items, copiedValue, onCopy, indent = false }: VariableGroupProps) {
  const [open, setOpen] = useState(true)
  if (!items || !items.length) return null

  return (
    <div style={{ borderBottom: '1px solid #f3f4f6' }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 8,
        padding: indent ? '7px 12px 7px 20px' : '8px 12px',
        background: 'none', border: 'none',
        cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
      }}>
        {indent && <div style={{ width: 2, height: 14, borderRadius: 2, background: color, flexShrink: 0, opacity: 0.5 }} />}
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
            <button
              key={item.name}
              onClick={() => onCopy(item.value)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: indent ? '4px 12px 4px 32px' : '4px 12px 4px 24px',
                background: 'none', border: 'none',
                cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', transition: 'background 0.1s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <TokenPreview kind={kind} item={item} />
              <span style={{ fontSize: 11, color: '#374151', flex: 1, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.name}
              </span>
              <span style={{
                fontSize: 10, flexShrink: 0, fontFamily: 'monospace',
                color: copiedValue === item.value ? '#16a34a' : '#9ca3af',
                fontWeight: copiedValue === item.value ? 600 : 400,
              }}>
                {copiedValue === item.value ? 'Copied!' : item.value}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}