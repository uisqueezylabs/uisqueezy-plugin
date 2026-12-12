/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT, type ITranslate } from '@/i18n'
import type { IPushReview } from '@/shared'

/** A copy of `set` with `id` added, or removed if it was there. */
export function toggleId(set: Set<string>, id: string): Set<string> {
  const next = new Set(set)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

export function formatDeletedSince(since: string | null, { t }: ITranslate = CURRENT, locale?: string): string {
  if (!since) return ''
  const date = new Date(since)
  return Number.isNaN(date.getTime()) ? '' : t('review.deletedOn', { date: date.toLocaleDateString(locale) })
}

/** Footer line of the review, e.g. `1 of 2 conflicts overwritten · 0 of 3 deleted`. */
export function reviewSummaryText(
  review: IPushReview,
  overwriteCount: number,
  removeCount: number,
  { t, tn }: ITranslate = CURRENT,
): string {
  return [
    review.conflicts.length ? tn('review.conflictsSummary', review.conflicts.length, { done: overwriteCount }) : '',
    review.deletions.length ? t('review.deletionsSummary', { done: removeCount, count: review.deletions.length }) : '',
  ]
    .filter(Boolean)
    .join(' · ')
}
