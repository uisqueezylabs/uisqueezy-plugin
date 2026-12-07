/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { pushReview } from '@tests/helpers/push'
import { describe, expect, it } from 'vitest'
import { formatDeletedSince, reviewSummaryText, toggleId } from '@/screens/home/utils/push-review'

describe('toggleId', () => {
  it('adds a missing id and removes a present one without changing the input', () => {
    const set = new Set(['a'])

    expect([...toggleId(set, 'b')]).toEqual(['a', 'b'])
    expect([...toggleId(set, 'a')]).toEqual([])
    expect([...set]).toEqual(['a'])
  })
})

describe('formatDeletedSince', () => {
  it('is empty for a missing or invalid date', () => {
    expect(formatDeletedSince(null)).toBe('')
    expect(formatDeletedSince('not a date')).toBe('')
  })

  it('prefixes a valid date', () => {
    expect(formatDeletedSince('2026-01-02T00:00:00Z')).toMatch(/^deleted /)
  })
})

describe('reviewSummaryText', () => {
  it('counts the chosen conflicts and deletions', () => {
    expect(reviewSummaryText(pushReview(), 1, 0)).toBe('1 of 2 conflicts overwritten · 0 of 1 deleted')
  })

  it('leaves out empty parts', () => {
    expect(reviewSummaryText(pushReview({ deletions: [] }), 0, 0)).toBe('0 of 2 conflicts overwritten')
    expect(reviewSummaryText(pushReview({ conflicts: [], deletions: [] }), 0, 0)).toBe('')
  })
})
