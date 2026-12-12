/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT, type ITranslate } from '@/i18n'
import type { IPushNotice } from '@/screens/home/types'
import type { IPushSummary } from '@/shared'
import { outdatedAckMessage } from '@/shared'

export function pushSuccessText(summary: IPushSummary, { t }: ITranslate = CURRENT): string {
  const parts = [
    summary.created ? t('pushNotices.created', { count: summary.created }) : '',
    summary.updated ? t('pushNotices.updated', { count: summary.updated }) : '',
    summary.unchanged ? t('pushNotices.unchanged', { count: summary.unchanged }) : '',
    summary.deleted ? t('pushNotices.deleted', { count: summary.deleted }) : '',
  ].filter(Boolean)
  return parts.length ? t('pushNotices.syncedWith', { parts: parts.join(', ') }) : t('home.notices.synced')
}

/** What a sync to Figma left behind: a waiting ack, skipped or failed variables, notes. */
export function buildPushNotices(summary: IPushSummary, { t, tn }: ITranslate = CURRENT): IPushNotice[] {
  const notices: IPushNotice[] = []

  if (summary.ack === 'pending_credits') {
    notices.push({
      tone: 'info',
      text: t('pushNotices.pendingCredits'),
    })
  }
  if (summary.ack === 'pending_retry') {
    notices.push({
      tone: 'info',
      text: t('pushNotices.pendingRetry'),
    })
  }
  if (summary.failureCount) {
    notices.push({
      tone: 'error',
      text: tn('pushNotices.failures', summary.failureCount),
      items: summary.failures.map((failure) => `${failure.name}: ${failure.error}`),
      total: summary.failureCount,
    })
  }
  if (summary.conflictCount) {
    notices.push({
      tone: 'warning',
      text: tn('pushNotices.conflicts', summary.conflictCount),
      items: summary.conflicts.map((conflict) => conflict.name),
      total: summary.conflictCount,
    })
  }
  if (summary.rejected.length) {
    notices.push({
      tone: 'error',
      text: tn('pushNotices.rejected', summary.rejected.length),
      items: summary.rejected.map((item) => item.message),
    })
  }
  if (summary.outdated) {
    notices.push({ tone: 'warning', text: outdatedAckMessage() })
  }
  if (summary.deletedInUISqueezy) {
    notices.push({
      tone: 'info',
      text: tn('pushNotices.deletedInUISqueezy', summary.deletedInUISqueezy),
    })
  }
  if (summary.unsupportedCount) {
    notices.push({
      tone: 'info',
      text: tn('pushNotices.unsupported', summary.unsupportedCount),
      items: summary.unsupported.map((item) => `${item.name}: ${item.message}`),
      total: summary.unsupportedCount,
    })
  }
  const { tokens, modeValues } = summary.unmapped
  if (tokens || modeValues) {
    const parts = [
      tokens ? tn('pushNotices.unmappedTokens', tokens) : '',
      modeValues ? tn('pushNotices.unmappedModeValues', modeValues) : '',
    ].filter(Boolean)
    const joined = parts.length === 2 ? t('pushNotices.and', { first: parts[0], second: parts[1] }) : parts[0]
    notices.push({
      tone: 'info',
      text: tn('pushNotices.unmapped', tokens + modeValues, { parts: joined ?? '' }),
    })
  }
  if (summary.stale) {
    notices.push({
      tone: 'info',
      text: tn('pushNotices.stale', summary.stale),
    })
  }
  if (summary.warnings.length) {
    notices.push({
      tone: 'warning',
      text: tn('pushNotices.warnings', summary.warnings.length),
      items: summary.warnings,
    })
  }

  return notices
}
