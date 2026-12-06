// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import { matchesQuery } from '@/app/utils/search'

describe('matchesQuery', () => {
  it('matches any value case-insensitively', () => {
    expect(matchesQuery('PRI', 'primary', 'x')).toBe(true)
    expect(matchesQuery('500', 'a', 500)).toBe(true)
    expect(matchesQuery('zzz', 'a', undefined, null)).toBe(false)
  })

  it('matches everything for an empty or blank query', () => {
    expect(matchesQuery('', 'a')).toBe(true)
    expect(matchesQuery('   ', 'a')).toBe(true)
  })
})
