/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { DateFormat } from './date.format'

export { DateFormat }

export const formatSyncTime = DateFormat.syncTime.bind(DateFormat)
export const formatShortDateTime = DateFormat.shortDateTime.bind(DateFormat)
