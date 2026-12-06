import { useState } from 'react'
import { ChevronIcon } from '@/components/icons'
import { VariableGroup } from '@/screens/variables/components/variable-group'
import { buildTypographySubGroups } from '@/screens/variables/utils'
import type { ITypographyTokens } from '@/types'

interface ITypographySectionProps {
  typography: ITypographyTokens
  copiedValue: string | null
  onCopy: (val: string) => void
}

export function TypographySection({ typography, copiedValue, onCopy }: ITypographySectionProps) {
  const [open, setOpen] = useState(true)

  const subGroups = buildTypographySubGroups(typography)
  const totalCount = subGroups.reduce((acc, g) => acc + g.items.length, 0)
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
          {subGroups.slice(0, 4).map((g) => (
            <div key={g.key} style={{ width: 7, height: 7, borderRadius: 2, background: g.color }} />
          ))}
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink)', flex: 1 }}>Typography</span>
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
          {subGroups.map((g) => (
            <VariableGroup
              key={g.key}
              label={g.label}
              color={g.color}
              kind="typography"
              items={g.items}
              copiedValue={copiedValue}
              onCopy={onCopy}
              indent
            />
          ))}
        </div>
      )}
    </div>
  )
}
