import React from 'react'
import type { TokenResponse } from '../types'
import { ColorsSection } from './ColorsSection'
import { TypographySection } from './TypographySection'
import { VariableGroup } from './VariableGroup'
import type { CollectionNavItem } from './CollectionsPanel'

interface VariablesContentProps {
  activeCollection: CollectionNavItem
  tokens: TokenResponse
  copiedValue: string | null
  onCopy: (val: string) => void
  colorGroups: { key: keyof TokenResponse; label: string; color: string }[]
}

export function VariablesContent({ activeCollection, tokens, copiedValue, onCopy, colorGroups }: VariablesContentProps) {
  const renderContent = () => {
    if (activeCollection.key === 'colors') {
      return (
        <ColorsSection
          groups={colorGroups.map(group => ({
            key: String(group.key),
            label: group.label,
            color: group.color,
            entries: tokens[group.key] as any[],
          }))}
          copiedHex={copiedValue}
          onCopy={onCopy}
        />
      )
    }

    if (activeCollection.key === 'typography' && tokens.typography) {
      return <TypographySection typography={tokens.typography} copiedValue={copiedValue} onCopy={onCopy} />
    }

    if (activeCollection.key === 'radii') {
      return <VariableGroup label="Border Radius" color="#D85A30" kind="radius" items={tokens.radii} copiedValue={copiedValue} onCopy={onCopy} />
    }

    if (activeCollection.key === 'spacing') {
      return <VariableGroup label="Spacing" color="#378ADD" kind="spacing" items={tokens.spacing} copiedValue={copiedValue} onCopy={onCopy} />
    }

    if (activeCollection.key === 'shadow') {
      return <VariableGroup label="Shadow" color="#6b7280" kind="shadow" items={tokens.shadow} copiedValue={copiedValue} onCopy={onCopy} />
    }

    if (activeCollection.key === 'size') {
      return <VariableGroup label="Size" color="#7C3AED" kind="size" items={tokens.size} copiedValue={copiedValue} onCopy={onCopy} />
    }

    if (activeCollection.key === 'breakpoint') {
      return <VariableGroup label="Breakpoint" color="#0891b2" kind="breakpoint" items={tokens.breakpoint} copiedValue={copiedValue} onCopy={onCopy} />
    }

    return <VariableGroup label="Z-Indices" color="#be185d" kind="zIndices" items={tokens.zIndices} copiedValue={copiedValue} onCopy={onCopy} />
  }

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      {renderContent()}
    </div>
  )
}
