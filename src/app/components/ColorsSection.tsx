import React, { useState } from 'react'
import type { ColorEntry } from '../types'
import { ChevronIcon } from './Icons'
import { ColorGroup } from './ColorGroup'

interface ColorsSectionProps {
  groups: { key: string; label: string; color: string; entries: ColorEntry[] }[]
  copiedHex: string | null
  onCopy: (hex: string) => void
}

export function ColorsSection({ groups, copiedHex, onCopy }: ColorsSectionProps) {
  const [open, setOpen] = useState(true)

  const totalCount = groups.reduce((acc, g) => acc + g.entries.length, 0)
  if (!totalCount) return null

  return (
    <div style={{ borderBottom: '1px solid var(--paper-3)' }}>
      {/* Parent header */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 12px', background: 'var(--paper-2)', border: 'none',
          borderBottom: open ? '1px solid var(--paper-3)' : 'none',
          cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
        }}
      >
        {/* Color dots preview */}
        <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
          {groups.map(g => (
            <div
              key={g.key}
              style={{ width: 7, height: 7, borderRadius: '50%', background: g.color }}
            />
          ))}
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink)', flex: 1 }}>Colors</span>
        <span style={{ fontSize: 10, color: 'var(--soft)', background: 'var(--paper-3)', borderRadius: 10, padding: '1px 6px', marginRight: 4 }}>
          {totalCount}
        </span>
        <ChevronIcon open={open} />
      </button>

      {/* Child groups */}
      {open && (
        <div>
          {groups.map(g => (
            <ColorGroup
              key={g.key}
              label={g.label}
              color={g.color}
              entries={g.entries}
              copiedHex={copiedHex}
              onCopy={onCopy}
              indent
            />
          ))}
        </div>
      )}
    </div>
  )
}