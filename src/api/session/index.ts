/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import { SessionManager } from './session.manager'

export { SessionManager }
export type { ISessionStore } from './interfaces'

export const REFRESH_LEEWAY_MS = SessionManager.REFRESH_LEEWAY_MS
export const REFRESH_RETRY_WINDOW_MS = SessionManager.RETRY_WINDOW_MS
