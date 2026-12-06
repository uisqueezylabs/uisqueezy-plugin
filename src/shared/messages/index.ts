/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import { SyncResultText } from './sync-result.text'

export { SyncResultText }

export const OUTDATED_ACK_MESSAGE = SyncResultText.OUTDATED_ACK
export const rejectionText = SyncResultText.rejection.bind(SyncResultText)
export const unsupportedText = SyncResultText.unsupported.bind(SyncResultText)
export const warningTag = SyncResultText.warningTag.bind(SyncResultText)
