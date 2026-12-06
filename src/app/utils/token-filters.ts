// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IColorEntry, ITypographyTokens, IVariableItem } from '@/app/types'

/** Case-insensitive substring match against any of `values`; an empty query matches everything. */
export function matchesQuery(query: string, ...values: Array<string | number | undefined>): boolean {
  if (!query) return true
  const normalized = query.toLowerCase()
  return values.some(value => String(value ?? '').toLowerCase().includes(normalized))
}

export function filterVariables(items: IVariableItem[] | undefined, query: string): IVariableItem[] {
  if (!query.trim()) return items || []
  return (items || []).filter(item => matchesQuery(query, item.name, item.value))
}

/** Matches the group label too, so searching "success" lists the whole success group. */
export function filterColors(entries: IColorEntry[] | undefined, query: string, groupLabel: string): IColorEntry[] {
  if (!query.trim()) return entries || []
  return (entries || []).filter(entry => matchesQuery(query, groupLabel, entry.name, entry.number, entry.hex))
}

/** Font families are matched by their `font-family/body` and `font-family/heading` names; a family that does not match is blanked. */
export function filterTypography(typography: ITypographyTokens | null, query: string): ITypographyTokens | null {
  if (!typography) return null
  if (!query.trim()) return typography

  const keepFamily = (name: string, value: string) => (matchesQuery(query, name, value) ? value : '')

  return {
    ...typography,
    fontFamilyBody: keepFamily('font-family/body', typography.fontFamilyBody),
    fontFamilyHeading: keepFamily('font-family/heading', typography.fontFamilyHeading),
    base: filterVariables(typography.base, query),
    fontSizeHeading: filterVariables(typography.fontSizeHeading, query),
    fontSizeBody: filterVariables(typography.fontSizeBody, query),
    letterSpacing: filterVariables(typography.letterSpacing, query),
    lineHeight: filterVariables(typography.lineHeight, query),
    fontWeight: filterVariables(typography.fontWeight, query),
    fontFamilyList: filterVariables(typography.fontFamilyList, query),
    paragraphSpacing: filterVariables(typography.paragraphSpacing, query),
    customTokens: filterVariables(typography.customTokens, query),
  }
}
