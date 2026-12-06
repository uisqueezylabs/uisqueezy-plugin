/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type { ISyncMessage } from '@/types'
import type { IPreparedPush, IPushContext } from '../../push'

/** A push waiting for the user's decisions in the review panel. */
export interface IPendingPush {
  context: IPushContext
  prepared: IPreparedPush
  request: ISyncMessage
  preparedAt: number
}
