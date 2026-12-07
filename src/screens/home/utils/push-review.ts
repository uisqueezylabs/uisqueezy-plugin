/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPushReview } from '@/shared'
import { plural } from '@/utils'

/** A copy of `set` with `id` added, or removed if it was there. */
export function toggleId(set: Set<string>, id: string): Set<string> {
  const next = new Set(set)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

export function formatDeletedSince(since: string | null): string {
  if (!since) return ''
  const date = new Date(since)
  return Number.isNaN(date.getTime()) ? '' : `deleted ${date.toLocaleDateString()}`
}

/** Footer line of the review, e.g. `1 of 2 conflicts overwritten · 0 of 3 deleted`. */
export function reviewSummaryText(review: IPushReview, overwriteCount: number, removeCount: number): string {
  return [
    review.conflicts.length
      ? `${overwriteCount} of ${plural(review.conflicts.length, 'conflict', 'conflicts')} overwritten`
      : '',
    review.deletions.length ? `${removeCount} of ${review.deletions.length} deleted` : '',
  ]
    .filter(Boolean)
    .join(' · ')
}
