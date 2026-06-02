// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

// Webpack, derleme zamanında DefinePlugin üzerinden process.env değerlerini
// koda gömer. Bu dosya tüm env değerleri için tek erişim noktasıdır.

export const env = {
  apiBaseUrl:   process.env.APP_API_BASE_URL   ?? 'https://uisqueezy-api-production.up.railway.app',
  storageKey:   process.env.APP_STORAGE_KEY    ?? 'uisqueezy_config',
  pluginName:   process.env.APP_PLUGIN_NAME    ?? 'UISqueezy',
  pluginWidth:  Number(process.env.APP_PLUGIN_WIDTH  ?? 520),
  pluginHeight: Number(process.env.APP_PLUGIN_HEIGHT ?? 560),
  isLocal:      process.env.APP_API_BASE_URL?.includes('localhost') ?? false,
} as const