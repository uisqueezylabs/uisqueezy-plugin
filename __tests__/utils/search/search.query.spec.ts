/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { SearchQuery } from '@/utils/search/search.query'

describe('SearchQuery.matches', () => {
  it('matches any value case-insensitively', () => {
    expect(SearchQuery.matches('PRI', 'primary', 'x')).toBe(true)
    expect(SearchQuery.matches('500', 'a', 500)).toBe(true)
    expect(SearchQuery.matches('zzz', 'a', undefined, null)).toBe(false)
  })

  it('matches everything for an empty or blank query', () => {
    expect(SearchQuery.matches('', 'a')).toBe(true)
    expect(SearchQuery.matches('   ', 'a')).toBe(true)
  })
})
