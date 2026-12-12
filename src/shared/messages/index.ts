/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { SyncResultText } from './sync-result.text'

export { SyncResultText }

/** The OUTDATED_ACK text in the current language. */
export const outdatedAckMessage = (): string => SyncResultText.OUTDATED_ACK
export const rejectionText = SyncResultText.rejection.bind(SyncResultText)
export const unsupportedText = SyncResultText.unsupported.bind(SyncResultText)
export const warningTag = SyncResultText.warningTag.bind(SyncResultText)
