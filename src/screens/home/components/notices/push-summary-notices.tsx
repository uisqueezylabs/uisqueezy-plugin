/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useI18n } from '@/i18n'
import { Notice } from '@/screens/home/components/notices/notice'
import { buildPushNotices } from '@/screens/home/utils'
import type { IPushSummary } from '@/shared'

interface IPushSummaryNoticesProps {
  summary: IPushSummary
}

export function PushSummaryNotices({ summary }: IPushSummaryNoticesProps) {
  const notices = buildPushNotices(summary, useI18n())
  if (!notices.length) return null
  return (
    <>
      {notices.map((notice) => (
        <Notice key={`${notice.tone}:${notice.text}`} {...notice} />
      ))}
    </>
  )
}
