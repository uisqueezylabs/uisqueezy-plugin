/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import { Notice } from '@/screens/home/components/notices/notice'
import { buildPushNotices } from '@/screens/home/utils'
import type { IPushSummary } from '@/shared'

interface IPushSummaryNoticesProps {
  summary: IPushSummary
}

export function PushSummaryNotices({ summary }: IPushSummaryNoticesProps) {
  const notices = buildPushNotices(summary)
  if (!notices.length) return null
  return (
    <>
      {notices.map((notice) => (
        <Notice key={`${notice.tone}:${notice.text}`} {...notice} />
      ))}
    </>
  )
}
