// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import { MODULE_CACHE_TTL_MS, fullyFreshCache, isFresh, moduleSkipReason } from '@/app/utils/module-cache'
import { TOKEN_MODULES } from '@/app/utils/tokens'

const NOW = 1_000_000

describe('isFresh', () => {
  it('is true for a successful fetch inside the TTL', () => {
    expect(isFresh({ status: 'success', fetchedAt: NOW - MODULE_CACHE_TTL_MS + 1 }, NOW)).toBe(true)
  })

  it('is false once the TTL has passed', () => {
    expect(isFresh({ status: 'success', fetchedAt: NOW - MODULE_CACHE_TTL_MS }, NOW)).toBe(false)
  })

  it('is false for errors and missing entries', () => {
    expect(isFresh({ status: 'error', fetchedAt: NOW }, NOW)).toBe(false)
    expect(isFresh(undefined, NOW)).toBe(false)
  })
})

describe('moduleSkipReason', () => {
  it('skips a module that is already loading', () => {
    expect(moduleSkipReason({ status: 'loading' }, false, NOW)).toBe('loading')
  })

  it('skips a fresh module', () => {
    expect(moduleSkipReason({ status: 'success', fetchedAt: NOW }, false, NOW)).toBe('fresh')
  })

  it('fetches stale, failed or unknown modules', () => {
    expect(moduleSkipReason({ status: 'success', fetchedAt: 0 }, false, NOW)).toBeNull()
    expect(moduleSkipReason({ status: 'error' }, false, NOW)).toBeNull()
    expect(moduleSkipReason(undefined, false, NOW)).toBeNull()
  })

  it('never skips when forced', () => {
    expect(moduleSkipReason({ status: 'loading' }, true, NOW)).toBeNull()
    expect(moduleSkipReason({ status: 'success', fetchedAt: NOW }, true, NOW)).toBeNull()
  })
})

describe('fullyFreshCache', () => {
  it('marks every token module as fetched at the given time', () => {
    const cache = fullyFreshCache(NOW)

    expect(Object.keys(cache)).toEqual(TOKEN_MODULES)
    expect(Object.values(cache).every(entry => entry?.status === 'success' && entry.fetchedAt === NOW)).toBe(true)
  })
})
