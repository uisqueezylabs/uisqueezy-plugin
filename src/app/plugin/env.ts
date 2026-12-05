// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------
//
// ⚠️  Figma plugin sandbox'ında "process" objesi YOKTUR.
//    Bu dosyada process.env.* KULLANILMAZ.
//    Tüm sabitler webpack.config.js → DefinePlugin tarafından
//    __APP_*__ formatında derleme zamanında koda gömülür.
//
// Dev → staging, Production → production URL kullanılır.
// Yerel test: `npm run build:local` API'yi http://localhost:5001'e yönlendirir. Figma bunu yalnızca
// manifest.json'daki devAllowedDomains sayesinde, plugin "Import from manifest" ile geliştirme
// plugin'i olarak çalışırken izin verir.

declare const __DEV__:            boolean
declare const __API_PROD_URL__:   string
declare const __API_STG_URL__:    string
/** Boş değilse API buraya gider (yalnızca `npm run build:local` / `watch:local`, development build). */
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
  /** Production build'de production, dev build'de staging URL */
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
