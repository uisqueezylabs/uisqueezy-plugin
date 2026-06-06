import React, { useState } from 'react'
import type { VariableItem, TypographyTokens } from '../types'
import { ChevronIcon } from './Icons'
import { VariableGroup } from './VariableGroup'

interface TypographySectionProps {
  typography: TypographyTokens
  copiedValue: string | null
  onCopy: (val: string) => void
}

// ─── Alt gruplar tanımı ───────────────────────────────────────────────────────

interface TypoSubGroup {
  key: string
  label: string
  color: string
  items: VariableItem[]
}

function buildSubGroups(typography: TypographyTokens): TypoSubGroup[] {
  return [
    {
      key: 'font-family',
      label: 'Font Family',
      color: '#8B5CF6',
      items: [
        { name: 'font-family/body',    value: typography.fontFamilyBody },
        { name: 'font-family/heading', value: typography.fontFamilyHeading },
      ].filter(item => item.value),
    },
    {
      key: 'base',
      label: 'Base',
      color: '#7C3AED',
      items: typography.base || [],
    },
    {
      key: 'font-size-heading',
      label: 'Font Size / Heading',
      color: '#6D28D9',
      items: typography.fontSizeHeading || [],
    },
    {
      key: 'font-size-body',
      label: 'Font Size / Body',
      color: '#5B21B6',
      items: typography.fontSizeBody || [],
    },
    {
      key: 'letter-spacing',
      label: 'Letter Spacing',
      color: '#4C1D95',
      items: typography.letterSpacing || [],
    },
    {
      key: 'line-height',
      label: 'Line Height',
      color: '#3B0764',
      items: typography.lineHeight || [],
    },
  ].filter(g => g.items.length > 0)
}

// ─── Component ────────────────────────────────────────────────────────────────

export function TypographySection({ typography, copiedValue, onCopy }: TypographySectionProps) {
  const [open, setOpen] = useState(true)

  const subGroups = buildSubGroups(typography)
  const totalCount = subGroups.reduce((acc, g) => acc + g.items.length, 0)
  if (!totalCount) return null

  return (
    <div style={{ borderBottom: '1px solid #f3f4f6' }}>
      {/* Parent header */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 12px', background: '#f9fafb', border: 'none',
          borderBottom: open ? '1px solid #f3f4f6' : 'none',
          cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
        }}
      >
        {/* Purple shade dots preview */}
        <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
          {subGroups.slice(0, 4).map(g => (
            <div key={g.key} style={{ width: 7, height: 7, borderRadius: 2, background: g.color }} />
          ))}
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#111827', flex: 1 }}>Typography</span>
        <span style={{ fontSize: 10, color: '#9ca3af', background: '#f3f4f6', borderRadius: 10, padding: '1px 6px', marginRight: 4 }}>
          {totalCount}
        </span>
        <ChevronIcon open={open} />
      </button>

      {/* Child groups */}
      {open && (
        <div>
          {subGroups.map(g => (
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
