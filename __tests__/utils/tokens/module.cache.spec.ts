/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { TokenModuleCache } from '@/utils/tokens/module.cache'
import { TokenResponse } from '@/utils/tokens/token.response'

const NOW = 1_000_000

describe('TokenModuleCache.isFresh', () => {
  it('is true for a successful fetch inside the TTL', () => {
    expect(TokenModuleCache.isFresh({ status: 'success', fetchedAt: NOW - TokenModuleCache.TTL_MS + 1 }, NOW)).toBe(
      true,
    )
  })

  it('is false once the TTL has passed', () => {
    expect(TokenModuleCache.isFresh({ status: 'success', fetchedAt: NOW - TokenModuleCache.TTL_MS }, NOW)).toBe(false)
  })

  it('is false for errors and missing entries', () => {
    expect(TokenModuleCache.isFresh({ status: 'error', fetchedAt: NOW }, NOW)).toBe(false)
    expect(TokenModuleCache.isFresh(undefined, NOW)).toBe(false)
  })
})

describe('TokenModuleCache.skipReason', () => {
  it('skips a module that is already loading', () => {
    expect(TokenModuleCache.skipReason({ status: 'loading' }, false, NOW)).toBe('loading')
  })

  it('skips a fresh module', () => {
    expect(TokenModuleCache.skipReason({ status: 'success', fetchedAt: NOW }, false, NOW)).toBe('fresh')
  })

  it('fetches stale, failed or unknown modules', () => {
    expect(TokenModuleCache.skipReason({ status: 'success', fetchedAt: 0 }, false, NOW)).toBeNull()
    expect(TokenModuleCache.skipReason({ status: 'error' }, false, NOW)).toBeNull()
    expect(TokenModuleCache.skipReason(undefined, false, NOW)).toBeNull()
  })

  it('never skips when forced', () => {
    expect(TokenModuleCache.skipReason({ status: 'loading' }, true, NOW)).toBeNull()
    expect(TokenModuleCache.skipReason({ status: 'success', fetchedAt: NOW }, true, NOW)).toBeNull()
  })
})

describe('TokenModuleCache.fullyFresh', () => {
  it('marks every token module as fetched at the given time', () => {
    const cache = TokenModuleCache.fullyFresh(NOW)

    expect(Object.keys(cache)).toEqual(TokenResponse.MODULES)
    expect(Object.values(cache).every((entry) => entry?.status === 'success' && entry.fetchedAt === NOW)).toBe(true)
  })
})
