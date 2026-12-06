// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { NoticeTone } from '@/app/types'

/** A sync outcome line; `items` can be expanded, `total` counts items beyond the capped list. */
export interface IPushNotice {
  tone: NoticeTone
  text: string
  items?: string[]
  total?: number
}
