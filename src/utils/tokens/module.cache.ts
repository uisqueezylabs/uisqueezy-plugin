/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IModuleCacheEntry, ModuleCache, ModuleSkipReason } from './interfaces'
import { TokenResponse } from './token.response'

/** TTL and skip rules for Variables-screen per-module fetches. */
export class TokenModuleCache {
  /** How long a fetched token module is reused before the Tokens screen fetches it again. */
  static readonly TTL_MS = 2 * 60 * 1000

  static isFresh(entry: IModuleCacheEntry | undefined, now = Date.now()): boolean {
    if (!entry?.fetchedAt || entry.status !== 'success') return false
    return now - entry.fetchedAt < TokenModuleCache.TTL_MS
  }

  /** Says why a module fetch can be skipped, or `null` when it should be fetched. `force` never skips. */
  static skipReason(entry: IModuleCacheEntry | undefined, force = false, now = Date.now()): ModuleSkipReason | null {
    if (force) return null
    if (entry?.status === 'loading') return 'loading'
    if (TokenModuleCache.isFresh(entry, now)) return 'fresh'
    return null
  }

  /** A cache where every module was fetched at `fetchedAt`, as after a full sync. */
  static fullyFresh(fetchedAt: number): ModuleCache {
    return Object.fromEntries(
      TokenResponse.MODULES.map((module) => [module, { status: 'success', fetchedAt }]),
    ) as ModuleCache
  }
}
