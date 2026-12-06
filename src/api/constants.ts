// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/** Lets UISqueezy count requests per plugin version (legacy endpoint retirement). */
export const PLUGIN_VERSION_HEADER = 'X-UISqueezy-Plugin-Version'

export const DEFAULT_TIMEOUT_MS = 30_000
/** Refresh this long before the access token expires, to skip a 401 round trip. */
export const REFRESH_LEEWAY_MS = 60_000
/** The backend gives a used refresh token 10 s of grace; retry a lost refresh only inside it. */
export const REFRESH_RETRY_WINDOW_MS = 8_000
export const RATE_LIMIT_RETRIES = 2
export const MAX_RETRY_AFTER_MS = 5_000

export const CREATE_SESSION_TIMEOUT_MS = 20_000
export const POLL_TIMEOUT_MS = 15_000
export const DEFAULT_LOGIN_LIFETIME_MS = 10 * 60 * 1000

export const LOGIN_MESSAGES = {
  opening: 'Opening UISqueezy sign in...',
  waiting: 'Waiting for browser approval...',
  reconnecting: 'Connection lost. Still waiting for browser approval...',
  expired: 'Sign in expired. Please try again.',
  consumed: 'This sign in was already used. Please sign in again.',
} as const
