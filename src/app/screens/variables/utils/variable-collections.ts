// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IColorEntry, ITokenResponse, ITypographyTokens } from '@/app/types'
import type { IColorGroupDefinition, IColorGroupView, ICollectionNavItem, IScaleCollection, ITypographySubGroup, ScaleCollectionKey } from '@/app/screens/variables/types'
import { filterColors } from '@/app/screens/variables/utils/token-filters'
import { typographyCount } from '@/app/utils/tokens'

export const COLOR_GROUPS: IColorGroupDefinition[] = [
  { key: 'palette',      label: 'Primary', color: 'var(--accent)' },
  { key: 'successColor', label: 'Success', color: 'var(--moss)' },
  { key: 'warnColor',    label: 'Warning', color: 'var(--sun)' },
  { key: 'infoColor',    label: 'Info',    color: 'var(--moss)' },
  { key: 'errorColor',   label: 'Error',   color: 'var(--accent)' },
]

export const SCALE_COLLECTIONS: Record<ScaleCollectionKey, IScaleCollection> = {
  radii:      { label: 'Border Radius', color: 'var(--accent)', kind: 'radius' },
  spacing:    { label: 'Spacing',       color: 'var(--moss)',   kind: 'spacing' },
  shadow:     { label: 'Shadow',        color: 'var(--mid)',    kind: 'shadow' },
  size:       { label: 'Size',          color: 'var(--moss)',   kind: 'size' },
  breakpoint: { label: 'Breakpoint',    color: 'var(--moss)',   kind: 'breakpoint' },
  zIndices:   { label: 'Z-Indices',     color: 'var(--moss)',   kind: 'zIndices' },
}

function semanticColors(tokens: ITokenResponse, group: IColorGroupDefinition): IColorEntry[] {
  return (tokens[group.key] as IColorEntry[] | undefined) || []
}

function colorCount(tokens: ITokenResponse): number {
  const semanticCount = COLOR_GROUPS.reduce((acc, group) => acc + semanticColors(tokens, group).length, 0)
  const namedCount = tokens.colorGroups
    ? Object.values(tokens.colorGroups).reduce((acc, entries) => acc + entries.length, 0)
    : 0
  return semanticCount + namedCount
}

/** The sidebar entries of the Tokens screen, in display order, with their token counts. */
export function buildCollections(tokens: ITokenResponse): ICollectionNavItem[] {
  const scale = (key: ScaleCollectionKey): ICollectionNavItem => ({
    key,
    label: SCALE_COLLECTIONS[key].label,
    count: tokens[key]?.length || 0,
    color: SCALE_COLLECTIONS[key].color,
  })

  return [
    { key: 'colors', label: 'Colors', count: colorCount(tokens), color: 'var(--accent)' },
    { key: 'typography', label: 'Typography', count: typographyCount(tokens.typography), color: 'var(--sun)' },
    scale('radii'),
    scale('spacing'),
    scale('shadow'),
    scale('size'),
    scale('breakpoint'),
    scale('zIndices'),
  ]
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

/** Semantic groups first, then the project's named color groups; a named group's swatch is its middle shade. */
export function buildColorGroups(tokens: ITokenResponse, query: string): IColorGroupView[] {
  const semantic = COLOR_GROUPS.map(group => ({
    key: String(group.key),
    label: group.label,
    color: group.color,
    entries: filterColors(semanticColors(tokens, group), query, group.label),
  }))
  const named = Object.entries(tokens.colorGroups || {}).map(([groupName, entries]) => ({
    key: `colorGroup-${groupName}`,
    label: capitalize(groupName),
    color: entries[Math.floor(entries.length / 2)]?.hex || 'var(--soft)',
    entries: filterColors(entries, query, groupName),
  }))
  return [...semantic, ...named]
}

/** Typography sections in display order; the body and heading families are listed after the family list. Empty sections are dropped. */
export function buildTypographySubGroups(typography: ITypographyTokens): ITypographySubGroup[] {
  const groups: ITypographySubGroup[] = [
    {
      key: 'font-family',
      label: 'Font Family',
      color: 'var(--sun)',
      items: [
        ...(typography.fontFamilyList || []),
        { name: 'font-family/body', value: typography.fontFamilyBody },
        { name: 'font-family/heading', value: typography.fontFamilyHeading },
      ].filter(item => item.value),
    },
    { key: 'font-size-heading', label: 'Font Size / Heading', color: 'var(--moss)', items: typography.fontSizeHeading || [] },
    { key: 'font-size-body', label: 'Font Size / Body', color: 'var(--moss)', items: typography.fontSizeBody || [] },
    { key: 'font-weight', label: 'Font Weight', color: 'var(--moss)', items: typography.fontWeight || [] },
    { key: 'letter-spacing', label: 'Letter Spacing', color: 'var(--moss)', items: typography.letterSpacing || [] },
    { key: 'line-height', label: 'Line Height', color: 'var(--moss)', items: typography.lineHeight || [] },
    { key: 'paragraph-spacing', label: 'Paragraph Spacing', color: 'var(--moss)', items: typography.paragraphSpacing || [] },
    { key: 'base', label: 'Base', color: 'var(--moss)', items: typography.base || [] },
  ]
  return groups.filter(group => group.items.length > 0)
}

export function isScaleCollection(key: ICollectionNavItem['key']): key is ScaleCollectionKey {
  return key in SCALE_COLLECTIONS
}
