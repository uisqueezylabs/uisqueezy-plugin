/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IDesignTokenStyleView, IDesignTokensView, IDesignTokenVariableView } from '@/types'
import type { IDesignTokensNavItem } from '../types'

/** Sidebar entries and search for the design tokens screen. */
export class DesignTokensNav {
  static items(view: IDesignTokensView | null): IDesignTokensNavItem[] {
    if (!view) return []
    const items: IDesignTokensNavItem[] = view.collections.map((collection) => ({
      key: `collection:${collection.id}`,
      label: collection.name,
      count: collection.variables.length,
      section: { kind: 'collection', collectionId: collection.id },
      hint: collection.linked
        ? `${collection.modes.length} ${collection.modes.length === 1 ? 'mode' : 'modes'}`
        : 'Not in this file yet',
    }))
    if (view.textStyles.length) {
      items.push({
        key: 'text-styles',
        label: 'Text styles',
        count: view.textStyles.length,
        section: { kind: 'text-styles' },
      })
    }
    if (view.effectStyles.length) {
      items.push({
        key: 'effect-styles',
        label: 'Effect styles',
        count: view.effectStyles.length,
        section: { kind: 'effect-styles' },
      })
    }
    return items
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
