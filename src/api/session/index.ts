/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { SessionManager } from './session.manager'

export type { ISessionStore } from './interfaces'
export { SessionManager }

export const REFRESH_LEEWAY_MS = SessionManager.REFRESH_LEEWAY_MS
export const REFRESH_RETRY_WINDOW_MS = SessionManager.RETRY_WINDOW_MS
