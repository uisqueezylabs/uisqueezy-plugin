import React from 'react'
import type { TokenResponse, VariableItem } from '../types'
import { ColorsSection } from '../components/ColorsSection'
import { VariableGroup } from '../components/VariableGroup'

// ─── Collection Groups config ─────────────────────────────────────────────────

export const COLOR_GROUPS: { key: keyof TokenResponse; label: string; color: string }[] = [
  { key: 'palette',      label: 'Primary', color: '#6C63FF' },
  { key: 'successColor', label: 'Success', color: '#16a34a' },
  { key: 'warnColor',    label: 'Warning', color: '#d97706' },
  { key: 'infoColor',    label: 'Info',    color: '#0284c7' },
  { key: 'errorColor',   label: 'Error',   color: '#dc2626' },
]

interface VariablesScreenProps {
  tokens: TokenResponse | null
  onCopy: (val: string) => void
  copiedValue: string | null
}

export function VariablesScreen({ tokens, onCopy, copiedValue }: VariablesScreenProps) {
  if (!tokens) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 8, padding: 24 }}>
        <div style={{ fontSize: 32, opacity: 0.15 }}>◈</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>No variables yet</div>
        <div style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center', lineHeight: 1.6 }}>
          Run a sync from the Home screen to populate your design tokens.
        </div>
      </div>
    )
  }

  const colorTotal = COLOR_GROUPS.reduce((acc, g) => acc + (tokens[g.key] as any[]).length, 0)
  const typoTotal = tokens.typography
    ? 2 + (tokens.typography.base?.length || 0) + (tokens.typography.fontSizeHeading?.length || 0) +
      (tokens.typography.fontSizeBody?.length || 0) + (tokens.typography.letterSpacing?.length || 0) +
      (tokens.typography.lineHeight?.length || 0)
    : 0
  const radiiTotal = tokens.radii?.length || 0
  const spacingTotal = tokens.spacing?.length || 0
  const total = colorTotal + typoTotal + radiiTotal + spacingTotal

  const typoItems: VariableItem[] = tokens.typography ? [
    { name: 'font-family/body',    value: tokens.typography.fontFamilyBody },
    { name: 'font-family/heading', value: tokens.typography.fontFamilyHeading },
    ...(tokens.typography.base || []),
    ...(tokens.typography.fontSizeHeading || []),
    ...(tokens.typography.fontSizeBody || []),
    ...(tokens.typography.letterSpacing || []),
    ...(tokens.typography.lineHeight || []),
  ] : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Summary */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', borderBottom: '1px solid #f3f4f6', background: '#fafafa', flexShrink: 0 }}>
        <span style={{ fontSize: 11, color: '#6b7280' }}>All collections</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>{total} variables</span>
      </div>

      {/* Scrollable list */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <ColorsSection
          groups={COLOR_GROUPS.map(g => ({
            key: String(g.key),
            label: g.label,
            color: g.color,
            entries: tokens[g.key] as any[],
          }))}
          copiedHex={copiedValue}
          onCopy={onCopy}
        />

        {typoItems.length > 0 && (
          <VariableGroup label="Typography" color="#8B5CF6" kind="typography" items={typoItems} copiedValue={copiedValue} onCopy={onCopy} />
        )}

        {tokens.radii && tokens.radii.length > 0 && (
          <VariableGroup label="Border Radius" color="#D85A30" kind="radius" items={tokens.radii} copiedValue={copiedValue} onCopy={onCopy} />
        )}

        {tokens.spacing && tokens.spacing.length > 0 && (
          <VariableGroup label="Spacing" color="#378ADD" kind="spacing" items={tokens.spacing} copiedValue={copiedValue} onCopy={onCopy} />
        )}
      </div>

      <div style={{ padding: '7px 12px', borderTop: '1px solid #f3f4f6', fontSize: 10, color: '#d1d5db', textAlign: 'center', flexShrink: 0 }}>
        Click any row to copy value
      </div>
    </div>
  )
}