// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import type { IPushSummary } from '@/app/plugin/push/push'
import { Notice } from '@/app/screens/home/components/notices/notice'
import { buildPushNotices } from '@/app/screens/home/utils/push-notices'

interface IPushSummaryNoticesProps {
  summary: IPushSummary
}

export function PushSummaryNotices({ summary }: IPushSummaryNoticesProps) {
  const notices = buildPushNotices(summary)
  if (!notices.length) return null
  return <>{notices.map((notice, index) => <Notice key={index} {...notice} />)}</>
}
