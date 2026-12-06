// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * Build-time settings. The Figma sandbox has no `process`, so never read `process.env` here:
 * webpack's DefinePlugin replaces the `__*__` constants below at build time.
 */

declare const __DEV__:            boolean
declare const __API_PROD_URL__:   string
declare const __API_STG_URL__:    string
/**
 * Set only by `npm run build:local` (development build). Figma allows localhost only through
 * `devAllowedDomains` in manifest.json, when the plugin is imported from the manifest.
 */
declare const __API_LOCAL_URL__:  string
declare const __STORAGE_KEY__:    string
declare const __PLUGIN_NAME__:    string
declare const __PLUGIN_VERSION__: string
declare const __PLUGIN_WIDTH__:   number
declare const __PLUGIN_HEIGHT__:  number
declare const __PLUGIN_MIN_WIDTH__:  number
declare const __PLUGIN_MIN_HEIGHT__: number
declare const __PLUGIN_MAX_WIDTH__:  number
declare const __PLUGIN_MAX_HEIGHT__: number

export const env = {
  /** Production URL in a production build, staging URL in a development build. */
  apiBaseUrl:  __API_LOCAL_URL__ || (__DEV__ ? __API_STG_URL__ : __API_PROD_URL__),
  storageKey:  __STORAGE_KEY__,
  pluginName:  __PLUGIN_NAME__,
  /** package.json version; sent as X-UISqueezy-Plugin-Version so UISqueezy can count versions. */
  pluginVersion: __PLUGIN_VERSION__,
  pluginWidth: __PLUGIN_WIDTH__,
  pluginHeight:__PLUGIN_HEIGHT__,
  pluginMinWidth: __PLUGIN_MIN_WIDTH__,
  pluginMinHeight: __PLUGIN_MIN_HEIGHT__,
  pluginMaxWidth: __PLUGIN_MAX_WIDTH__,
  pluginMaxHeight: __PLUGIN_MAX_HEIGHT__,
  isLocal:     __DEV__,
} as const
