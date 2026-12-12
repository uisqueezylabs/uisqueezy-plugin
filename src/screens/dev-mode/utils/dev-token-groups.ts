/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { DesignTokenVariableType, IDesignTokensView } from '@/types'

export interface IDevTokenRow {
  id: string
  name: string
  type: DesignTokenVariableType
  /** Value of the collection's first mode. */
  value: string
  swatch?: string
  /** Name the CSS export writes; empty for tokens it leaves out (booleans). */
  cssName: string
}

export interface IDevTokenGroup {
  id: string
  name: string
  rows: IDevTokenRow[]
}

/** The file's tokens by collection for the Dev Mode Tokens tab, filtered by name or CSS name. */
export function devTokenGroups(
  view: IDesignTokensView | null,
  names: Record<string, string>,
  query: string,
): IDevTokenGroup[] {
  if (!view) return []
  const needle = query.trim().toLowerCase()
  const groups: IDevTokenGroup[] = []
  for (const collection of view.collections) {
    const modeId = collection.modes[0]?.id ?? ''
    const rows: IDevTokenRow[] = []
    for (const variable of collection.variables) {
      const cssName = names[variable.tokenId] ?? ''
      if (needle && !variable.name.toLowerCase().includes(needle) && !cssName.toLowerCase().includes(needle)) continue
      const value = variable.values[modeId]
      const swatch = value && (value.kind === 'color' || value.kind === 'alias') ? value.css : undefined
      rows.push({
        id: variable.tokenId,
        name: variable.name,
        type: variable.type,
        value: value?.text ?? '',
        ...(swatch ? { swatch } : {}),
        cssName,
      })
    }
    if (rows.length) groups.push({ id: collection.id, name: collection.name, rows })
  }
  return groups
}
