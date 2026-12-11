/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type PresetKey, presetsOf } from '@contract/v3'
import type { DesignTokenStyleGroup, IDesignTokenStyleView, IDesignTokensView, IDesignTokenVariableView } from '@/types'
import type { DesignTokensSection, DesignTokensTab, IDesignTokensNavItem } from '../types'

const PRESET_LABELS: Record<PresetKey, string> = {
  colors: 'Colors',
  space: 'Space',
  size: 'Size',
  radius: 'Border radius',
  borderWidth: 'Border width',
  opacity: 'Opacity',
  fontSize: 'Font size',
  fontWeight: 'Font weight',
  lineHeight: 'Line height',
  letterSpacing: 'Letter spacing',
  paragraphSpacing: 'Paragraph spacing',
  zIndex: 'Z-index',
  breakpoint: 'Breakpoint',
  genericDimension: 'Generic dimension',
  fontFamily: 'Font family',
  fontStyle: 'Font style',
  productCopy: 'Product copy',
  otherStrings: 'Other strings',
  options: 'Options',
}

const STYLE_LABELS: Record<DesignTokenStyleGroup, string> = {
  typography: 'Typography',
  shadows: 'Shadows',
  blurs: 'Blurs',
}

const DIMENSIONS: PresetKey[] = [
  'space',
  'size',
  'radius',
  'borderWidth',
  'opacity',
  'fontSize',
  'fontWeight',
  'lineHeight',
  'letterSpacing',
  'paragraphSpacing',
  'zIndex',
  'breakpoint',
  'genericDimension',
]

const STRINGS: PresetKey[] = ['fontFamily', 'fontStyle', 'productCopy', 'otherStrings']

/** Sidebar entries and search for the design tokens screen, same pages and counts as the client. */
export class DesignTokensNav {
  static items(view: IDesignTokensView | null, tab: DesignTokensTab): IDesignTokensNavItem[] {
    if (!view) return []
    return tab === 'all' ? DesignTokensNav.allItems(view) : DesignTokensNav.collectionItems(view)
  }

  /** Colors, the style pages, then Dimensions, Strings and Options (the client's order). */
  static allItems(view: IDesignTokensView): IDesignTokensNavItem[] {
    const preset = (key: PresetKey, depth: number): IDesignTokensNavItem => ({
      key: `preset:${key}`,
      label: PRESET_LABELS[key],
      count: DesignTokensNav.presetVariables(view, key).length,
      depth,
      section: { kind: 'preset', preset: key },
    })
    const style = (group: DesignTokenStyleGroup): IDesignTokensNavItem => ({
      key: `styles:${group}`,
      label: STYLE_LABELS[group],
      count: DesignTokensNav.groupStyles(view, group).length,
      depth: 0,
      section: { kind: 'styles', group },
    })
    const group = (key: string, label: string, presets: PresetKey[]): IDesignTokensNavItem => {
      const children = presets.map((item) => preset(item, 1))
      return { key, label, count: children.reduce((sum, child) => sum + child.count, 0), depth: 0, children }
    }
    return [
      preset('colors', 0),
      style('typography'),
      style('shadows'),
      style('blurs'),
      group('group:dimensions', 'Dimensions', DIMENSIONS),
      group('group:strings', 'Strings', STRINGS),
      preset('options', 0),
    ]
  }

  static collectionItems(view: IDesignTokensView): IDesignTokensNavItem[] {
    return view.collections.map((collection) => ({
      key: `collection:${collection.id}`,
      label: collection.name,
      count: collection.variables.length,
      depth: 0,
      section: { kind: 'collection', collectionId: collection.id },
      hint: collection.linked
        ? `${collection.modes.length} ${collection.modes.length === 1 ? 'mode' : 'modes'}`
        : 'Not in this file yet',
    }))
  }

  /** Items that open a page, depth first (group headers left out). */
  static selectable(items: readonly IDesignTokensNavItem[]): IDesignTokensNavItem[] {
    return items.flatMap((item) => [
      ...(item.section ? [item] : []),
      ...DesignTokensNav.selectable(item.children ?? []),
    ])
  }

  /** Variables of a page across all collections; one variable can show on several pages (GAP + WIDTH_HEIGHT). */
  static presetVariables(view: IDesignTokensView, preset: PresetKey): IDesignTokenVariableView[] {
    return view.collections.flatMap((collection) =>
      collection.variables.filter((variable) =>
        presetsOf({
          resolvedType: variable.type,
          scopes: variable.scopes as Parameters<typeof presetsOf>[0]['scopes'],
          tags: variable.tags as Parameters<typeof presetsOf>[0]['tags'],
        }).includes(preset),
      ),
    )
  }

  static groupStyles(view: IDesignTokensView, group: DesignTokenStyleGroup): IDesignTokenStyleView[] {
    return [...view.textStyles, ...view.effectStyles].filter((style) => style.group === group)
  }

  static sectionVariables(view: IDesignTokensView, section: DesignTokensSection): IDesignTokenVariableView[] {
    if (section.kind === 'preset') return DesignTokensNav.presetVariables(view, section.preset)
    if (section.kind === 'collection')
      return view.collections.find((collection) => collection.id === section.collectionId)?.variables ?? []
    return []
  }

  static matches(text: string, query: string): boolean {
    const needle = query.trim().toLowerCase()
    return !needle || text.toLowerCase().includes(needle)
  }

  static variables(variables: readonly IDesignTokenVariableView[], query: string): IDesignTokenVariableView[] {
    return variables.filter(
      (variable) =>
        DesignTokensNav.matches(variable.name, query) ||
        Object.values(variable.values).some((value) => DesignTokensNav.matches(value.text, query)),
    )
  }

  static styles(styles: readonly IDesignTokenStyleView[], query: string): IDesignTokenStyleView[] {
    return styles.filter(
      (style) => DesignTokensNav.matches(style.name, query) || DesignTokensNav.matches(style.summary, query),
    )
  }
}
