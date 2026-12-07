/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { collectionToken } from '@tests/helpers/collections'
import { describe, expect, it } from 'vitest'
import {
  countByModule,
  filterCollectionTokens,
  formatPulledAt,
  isColorValue,
  tokenMatchesQuery,
  visibleModules,
} from '@/screens/collections/utils/collection-tokens'
import type { IFigmaCollectionToken } from '@/types'

describe('formatPulledAt', () => {
  it('says the collection was never pulled when there is no date', () => {
    expect(formatPulledAt(null)).toBe('Not pulled')
    expect(formatPulledAt(undefined)).toBe('Not pulled')
  })

  it('prefixes a pulled date', () => {
    expect(formatPulledAt('2026-03-04T10:20:00Z')).toMatch(/^Pulled /)
  })
})

describe('isColorValue', () => {
  it('accepts 3, 6 and 8 digit hex values of color tokens', () => {
    for (const value of ['#fff', '#A1B2C3', '#a1b2c3ff']) {
      expect(isColorValue(collectionToken({ module: 'color', value }))).toBe(true)
    }
  })

  it('rejects other values and other modules', () => {
    expect(isColorValue(collectionToken({ module: 'color', value: 'rgb(0,0,0)' }))).toBe(false)
    expect(isColorValue(collectionToken({ module: 'color', value: null }))).toBe(false)
    expect(isColorValue(collectionToken({ module: 'spacing', value: '#fff' }))).toBe(false)
  })
})

describe('tokenMatchesQuery', () => {
  const token = collectionToken({
    name: 'brand/primary',
    tokenName: 'brandPrimary',
    value: '#0055FF',
    resolvedType: 'COLOR',
    module: 'color',
  })

  it('matches everything for a blank query', () => {
    expect(tokenMatchesQuery(token, '   ')).toBe(true)
  })

  it('matches name, token name, value, type and module label case-insensitively', () => {
    for (const query of ['PRIMARY', 'brandprim', '0055ff', 'color', 'Color']) {
      expect(tokenMatchesQuery(token, query)).toBe(true)
    }
    expect(tokenMatchesQuery(token, 'spacing')).toBe(false)
  })
})

describe('countByModule and visibleModules', () => {
  const tokens: IFigmaCollectionToken[] = [
    collectionToken({ id: '1', module: 'spacing' }),
    collectionToken({ id: '2', module: 'color' }),
    collectionToken({ id: '3', module: 'spacing' }),
    collectionToken({ id: '4', module: 'zIndex' }),
  ]

  it('counts tokens per module', () => {
    const counts = countByModule(tokens)
    expect(counts.get('spacing')).toBe(2)
    expect(counts.get('color')).toBe(1)
    expect(counts.has('typography')).toBe(false)
  })

  it('lists only present modules in display order', () => {
    expect(visibleModules(countByModule(tokens))).toEqual(['color', 'spacing', 'zIndex'])
  })
})

describe('filterCollectionTokens', () => {
  const tokens = [
    collectionToken({ id: '1', module: 'color', name: 'brand/primary' }),
    collectionToken({ id: '2', module: 'color', name: 'brand/secondary' }),
    collectionToken({ id: '3', module: 'spacing', name: 'space/primary' }),
  ]

  it('keeps every token for all modules and no query', () => {
    expect(filterCollectionTokens(tokens, 'all', '')).toHaveLength(3)
  })

  it('filters by module and query together', () => {
    expect(filterCollectionTokens(tokens, 'color', '').map((t) => t.id)).toEqual(['1', '2'])
    expect(filterCollectionTokens(tokens, 'all', 'primary').map((t) => t.id)).toEqual(['1', '3'])
    expect(filterCollectionTokens(tokens, 'color', 'primary').map((t) => t.id)).toEqual(['1'])
  })
})
