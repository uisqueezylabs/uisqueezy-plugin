/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ModuleCounts, ModuleFilter } from '@/screens/collections/types'
import type { FigmaCollectionTokenModule, IFigmaCollectionToken } from '@/types'
import { formatShortDateTime, isHexColor, matchesQuery } from '@/utils'

export const MODULE_LABELS: Record<FigmaCollectionTokenModule, string> = {
  color: 'Color',
  typography: 'Typography',
  spacing: 'Spacing',
  size: 'Size',
  radii: 'Radii',
  shadow: 'Shadow',
  breakpoint: 'Breakpoint',
  zIndex: 'Z-Index',
}

export const MODULE_ORDER: FigmaCollectionTokenModule[] = [
  'color',
  'typography',
  'spacing',
  'size',
  'radii',
  'shadow',
  'breakpoint',
  'zIndex',
]

export function formatPulledAt(value: string | null | undefined): string {
  if (!value) return 'Not pulled'
  return `Pulled ${formatShortDateTime(value)}`
}

export function isColorValue(token: IFigmaCollectionToken): boolean {
  return token.module === 'color' && isHexColor(token.value)
}

export function tokenMatchesQuery(token: IFigmaCollectionToken, query: string): boolean {
  return matchesQuery(query, token.name, token.tokenName, token.value, token.resolvedType, MODULE_LABELS[token.module])
}

export function countByModule(tokens: IFigmaCollectionToken[]): ModuleCounts {
  const counts: ModuleCounts = new Map()
  for (const token of tokens) counts.set(token.module, (counts.get(token.module) ?? 0) + 1)
  return counts
}

/** Modules present in `counts`, in display order. */
export function visibleModules(counts: ModuleCounts): FigmaCollectionTokenModule[] {
  return MODULE_ORDER.filter((module) => counts.has(module))
}

export function filterCollectionTokens(
  tokens: IFigmaCollectionToken[],
  module: ModuleFilter,
  query: string,
): IFigmaCollectionToken[] {
  return tokens.filter((token) => (module === 'all' || token.module === module) && tokenMatchesQuery(token, query))
}
