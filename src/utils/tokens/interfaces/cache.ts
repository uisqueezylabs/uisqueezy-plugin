/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type { TokenModule } from '@/types'

export type ModuleCacheStatus = 'idle' | 'loading' | 'success' | 'error'

export interface IModuleCacheEntry {
  status: ModuleCacheStatus
  fetchedAt?: number
  error?: string
}

export type ModuleCache = Partial<Record<TokenModule, IModuleCacheEntry>>

export type ModuleSkipReason = 'loading' | 'fresh'
