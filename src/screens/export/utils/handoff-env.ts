/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

declare const __DEV__: boolean
declare const __API_PROD_URL__: string
declare const __API_STG_URL__: string
declare const __API_LOCAL_URL__: string
declare const __WEB_URL__: string

/** Build-time addresses the developer handoff shows (same API choice as the sandbox's env). */
export const HANDOFF_ENV = {
  apiUrl: __API_LOCAL_URL__ || (__DEV__ ? __API_STG_URL__ : __API_PROD_URL__),
  productionApiUrl: __API_PROD_URL__,
  webUrl: __WEB_URL__,
} as const
