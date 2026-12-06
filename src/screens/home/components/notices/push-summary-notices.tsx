// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IPushSummary } from '@plugin/push/push'
import { Notice } from '@/screens/home/components/notices/notice'
import { buildPushNotices } from '@/screens/home/utils'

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
