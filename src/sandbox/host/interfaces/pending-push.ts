/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ISyncMessage } from '@/types'
import type { IPreparedPush, IPreparedPushV3, IPushContext } from '../../push'

/** A push waiting for the user's decisions in the review panel. */
export interface IPendingPush {
  context: IPushContext
  prepared: IPreparedPush | IPreparedPushV3
  request: ISyncMessage
  preparedAt: number
}
