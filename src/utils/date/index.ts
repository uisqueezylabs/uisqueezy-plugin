/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import { DateFormat } from './date.format'

export { DateFormat }

export const formatSyncTime = DateFormat.syncTime.bind(DateFormat)
export const formatShortDateTime = DateFormat.shortDateTime.bind(DateFormat)
