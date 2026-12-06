import { useState } from 'react'
import { ChevronIcon } from '@/components/icons'
import { ColorGroup } from '@/screens/variables/components/color/color-group'
import type { IColorGroupView } from '@/screens/variables/types'

interface IColorsSectionProps {
  groups: IColorGroupView[]
  copiedHex: string | null
  onCopy: (hex: string) => void
}

export function ColorsSection({ groups, copiedHex, onCopy }: IColorsSectionProps) {
  const [open, setOpen] = useState(true)

  const totalCount = groups.reduce((acc, g) => acc + g.entries.length, 0)
  if (!totalCount) return null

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
          padding: '8px 12px',
          background: 'var(--paper-2)',
          border: 'none',
          borderBottom: open ? '1px solid var(--paper-3)' : 'none',
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: 'inherit',
        }}
      >
        <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
          {groups.map((g) => (
            <div key={g.key} style={{ width: 7, height: 7, borderRadius: '50%', background: g.color }} />
          ))}
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink)', flex: 1 }}>Colors</span>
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
          {totalCount}
        </span>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div>
          {groups.map((g) => (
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
