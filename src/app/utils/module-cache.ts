// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { TokenModule } from '@/app/types'
import { TOKEN_MODULES } from '@/app/utils/tokens'

/** How long a fetched token module is reused before the Tokens screen fetches it again. */
export const MODULE_CACHE_TTL_MS = 2 * 60 * 1000

export type ModuleCacheStatus = 'idle' | 'loading' | 'success' | 'error'

export interface IModuleCacheEntry {
  status: ModuleCacheStatus
  fetchedAt?: number
  error?: string
}

export type ModuleCache = Partial<Record<TokenModule, IModuleCacheEntry>>

export type ModuleSkipReason = 'loading' | 'fresh'

export function isFresh(entry: IModuleCacheEntry | undefined, now = Date.now()): boolean {
  if (!entry?.fetchedAt || entry.status !== 'success') return false
  return now - entry.fetchedAt < MODULE_CACHE_TTL_MS
}

/** Says why a module fetch can be skipped, or `null` when it should be fetched. `force` never skips. */
export function moduleSkipReason(
  entry: IModuleCacheEntry | undefined,
  force = false,
  now = Date.now(),
): ModuleSkipReason | null {
  if (force) return null
  if (entry?.status === 'loading') return 'loading'
  if (isFresh(entry, now)) return 'fresh'
  return null
}

/** A cache where every module was fetched at `fetchedAt`, as after a full sync. */
export function fullyFreshCache(fetchedAt: number): ModuleCache {
  return Object.fromEntries(
    TOKEN_MODULES.map(module => [module, { status: 'success', fetchedAt }]),
  ) as ModuleCache
}
