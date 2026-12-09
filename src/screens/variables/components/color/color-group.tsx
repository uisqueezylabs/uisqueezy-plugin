import { useState } from 'react'
import { ChevronIcon } from '@/components/icons'
import { colorEntryKey, colorEntryLabel } from '@/screens/variables/utils'
import type { IColorEntry } from '@/types'

interface IColorGroupProps {
  label: string
  color: string
  entries: IColorEntry[]
  copiedHex: string | null
  onCopy: (hex: string) => void
  indent?: boolean
}

export function ColorGroup({ label, color, entries, copiedHex, onCopy, indent = false }: IColorGroupProps) {
  const [open, setOpen] = useState(true)

  return (
    <div style={{ borderBottom: '1px solid var(--paper-3)' }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: indent ? '7px 12px 7px 20px' : '8px 12px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: 'inherit',
        }}
      >
        {indent && (
          <div style={{ width: 2, height: 14, borderRadius: 2, background: color, flexShrink: 0, opacity: 0.5 }} />
        )}
        <div style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }} />
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--ink-2)', flex: 1 }}>{label}</span>
        <span
          style={{
            fontSize: 10,
            color: 'var(--soft)',
            background: 'var(--paper-3)',
            borderRadius: 10,
            padding: '1px 6px',
            marginRight: 4,
          }}
        >
          {entries.length}
        </span>
        <ChevronIcon open={open} />
      </button>
      {open && (
        <div style={{ paddingBottom: 4 }}>
          {entries.map((entry) => (
            <button
              type="button"
              key={colorEntryKey(entry)}
              onClick={() => onCopy(entry.hex)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: indent ? '4px 12px 4px 32px' : '4px 12px 4px 24px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'inherit',
                transition: 'background 0.1s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--paper-2)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 5,
                  background: entry.hex,
                  border: '1px solid var(--swatch-border)',
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: 11, color: 'var(--ink-2)', flex: 1 }}>{colorEntryLabel(label, entry)}</span>
              <span
                style={{
                  fontSize: 10,
                  color: copiedHex === entry.hex ? 'var(--moss)' : 'var(--soft)',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: copiedHex === entry.hex ? 600 : 400,
                  flexShrink: 0,
                }}
              >
                {copiedHex === entry.hex ? 'Copied!' : entry.hex}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
