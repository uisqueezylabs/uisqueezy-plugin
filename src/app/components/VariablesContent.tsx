import React from 'react'
import type { ColorEntry, TokenResponse, VariableItem } from '../types'
import { ColorsGridSection } from './ColorsGridSection'
import { ColorsSection } from './ColorsSection'
import { TypographySection } from './TypographySection'
import { VariableGroup } from './VariableGroup'
import type { CollectionNavItem } from './CollectionsPanel'
import type { ColorViewMode } from './VariablesHeader'

interface VariablesContentProps {
  activeCollection: CollectionNavItem
  tokens: TokenResponse
  copiedValue: string | null
  onCopy: (val: string) => void
  colorGroups: { key: keyof TokenResponse; label: string; color: string }[]
  query: string
  colorViewMode: ColorViewMode
}

function matchesQuery(...values: Array<string | number | undefined>): boolean {
  const query = values[0]
  if (typeof query !== 'string' || !query) return true

  const normalized = query.toLowerCase()
  return values.slice(1).some(value => String(value || '').toLowerCase().includes(normalized))
}

function filterVariables(items: VariableItem[] | undefined, query: string): VariableItem[] {
  if (!query.trim()) return items || []
  return (items || []).filter(item => matchesQuery(query, item.name, item.value))
}

function filterColors(entries: ColorEntry[] | undefined, query: string, label: string): ColorEntry[] {
  if (!query.trim()) return entries || []
  return (entries || []).filter(entry => matchesQuery(query, label, entry.name, entry.number, entry.hex))
}

function filterTypography(tokens: TokenResponse, query: string): TokenResponse['typography'] {
  if (!tokens.typography) return null
  if (!query.trim()) return tokens.typography

  const fontFamilyItems = [
    { name: 'font-family/body', value: tokens.typography.fontFamilyBody },
    { name: 'font-family/heading', value: tokens.typography.fontFamilyHeading },
  ].filter(item => matchesQuery(query, item.name, item.value))

  return {
    ...tokens.typography,
    fontFamilyBody: fontFamilyItems.find(item => item.name === 'font-family/body')?.value || '',
    fontFamilyHeading: fontFamilyItems.find(item => item.name === 'font-family/heading')?.value || '',
    base: filterVariables(tokens.typography.base, query),
    fontSizeHeading: filterVariables(tokens.typography.fontSizeHeading, query),
    fontSizeBody: filterVariables(tokens.typography.fontSizeBody, query),
    letterSpacing: filterVariables(tokens.typography.letterSpacing, query),
    lineHeight: filterVariables(tokens.typography.lineHeight, query),
    customTokens: filterVariables(tokens.typography.customTokens, query),
  }
}

export function VariablesContent({ activeCollection, tokens, copiedValue, onCopy, colorGroups, query, colorViewMode }: VariablesContentProps) {
  const renderContent = () => {
    if (activeCollection.key === 'colors') {
      const groups = colorGroups.map(group => ({
        key: String(group.key),
        label: group.label,
        color: group.color,
        entries: filterColors(tokens[group.key] as ColorEntry[], query, group.label),
      }))

      if (colorViewMode === 'grid') {
        return <ColorsGridSection groups={groups} copiedHex={copiedValue} onCopy={onCopy} />
      }

      return (
        <ColorsSection
          groups={groups}
          copiedHex={copiedValue}
          onCopy={onCopy}
        />
      )
    }

    if (activeCollection.key === 'typography' && tokens.typography) {
      const typography = filterTypography(tokens, query)
      return typography ? <TypographySection typography={typography} copiedValue={copiedValue} onCopy={onCopy} /> : null
    }

    if (activeCollection.key === 'radii') {
      return <VariableGroup label="Border Radius" color="var(--accent)" kind="radius" items={filterVariables(tokens.radii, query)} copiedValue={copiedValue} onCopy={onCopy} />
    }

    if (activeCollection.key === 'spacing') {
      return <VariableGroup label="Spacing" color="var(--moss)" kind="spacing" items={filterVariables(tokens.spacing, query)} copiedValue={copiedValue} onCopy={onCopy} />
    }

    if (activeCollection.key === 'shadow') {
      return <VariableGroup label="Shadow" color="var(--mid)" kind="shadow" items={filterVariables(tokens.shadow, query)} copiedValue={copiedValue} onCopy={onCopy} />
    }

    if (activeCollection.key === 'size') {
      return <VariableGroup label="Size" color="var(--moss)" kind="size" items={filterVariables(tokens.size, query)} copiedValue={copiedValue} onCopy={onCopy} />
    }

    if (activeCollection.key === 'breakpoint') {
      return <VariableGroup label="Breakpoint" color="var(--moss)" kind="breakpoint" items={filterVariables(tokens.breakpoint, query)} copiedValue={copiedValue} onCopy={onCopy} />
    }

    return <VariableGroup label="Z-Indices" color="var(--moss)" kind="zIndices" items={filterVariables(tokens.zIndices, query)} copiedValue={copiedValue} onCopy={onCopy} />
  }

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      {renderContent()}
    </div>
  )
}
