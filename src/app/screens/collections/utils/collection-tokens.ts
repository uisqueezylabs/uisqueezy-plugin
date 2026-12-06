// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { FigmaCollectionTokenModule, IFigmaCollectionToken } from '@/app/types'
import type { ModuleCounts, ModuleFilter } from '@/app/screens/collections/types'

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

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i

export function formatPulledAt(value: string | null | undefined): string {
  if (!value) return 'Not pulled'
  return `Pulled ${new Date(value).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })}`
}

export function isColorValue(token: IFigmaCollectionToken): boolean {
  return token.module === 'color' && HEX_COLOR.test(String(token.value ?? ''))
}

export function tokenMatchesQuery(token: IFigmaCollectionToken, query: string): boolean {
  if (!query.trim()) return true
  const normalized = query.toLowerCase()
  return [
    token.name,
    token.tokenName,
    token.value ?? '',
    token.resolvedType ?? '',
    MODULE_LABELS[token.module],
  ].some(value => String(value).toLowerCase().includes(normalized))
}

export function countByModule(tokens: IFigmaCollectionToken[]): ModuleCounts {
  const counts: ModuleCounts = new Map()
  for (const token of tokens) counts.set(token.module, (counts.get(token.module) ?? 0) + 1)
  return counts
}

/** Modules present in `counts`, in display order. */
export function visibleModules(counts: ModuleCounts): FigmaCollectionTokenModule[] {
  return MODULE_ORDER.filter(module => counts.has(module))
}

export function filterCollectionTokens(tokens: IFigmaCollectionToken[], module: ModuleFilter, query: string): IFigmaCollectionToken[] {
  return tokens.filter(token => (module === 'all' || token.module === module) && tokenMatchesQuery(token, query))
}
