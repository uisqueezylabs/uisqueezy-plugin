/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type { IPullReportSummary } from '@/shared'

export interface IPullSuccessMessage {
  type: 'pull-success'
  count: number
  /** Pull v2 report summary (missing when the server sent no report). */
  report?: IPullReportSummary
}

export interface IPullMessage {
  type: 'pull'
  projectId: string
}
