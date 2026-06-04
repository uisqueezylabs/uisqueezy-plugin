// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

// Webpack, derleme zamanında DefinePlugin üzerinden process.env değerlerini
// koda gömer. Bu dosya tüm env değerleri için tek erişim noktasıdır.

const PRODUCTION_URL = process.env.APP_API_BASE_URL ?? 'https://uisqueezy-api-production.up.railway.app'
const STAGING_URL    = 'https://uisqueezy-api-staging.up.railway.app'
const LOCAL_URL      = 'http://localhost:5001'

export const env = {
  /** Production API URL (manifest allowedDomains) */
  productionUrl: PRODUCTION_URL,
  /** Staging API URL (manifest devAllowedDomains) */
  stagingUrl:    STAGING_URL,
  /** Local dev server URL (manifest devAllowedDomains) */
  localUrl:      LOCAL_URL,
  /**
   * Runtime'da kullanılacak base URL.
   * Production build → her zaman production URL.
   * Dev build → önce localhost, bağlanamazsa staging denenir (resolveApiUrl ile).
   */
  apiBaseUrl:    PRODUCTION_URL,

  storageKey:   process.env.APP_STORAGE_KEY  ?? 'uisqueezy_config',
  pluginName:   process.env.APP_PLUGIN_NAME  ?? 'UISqueezy',
  pluginWidth:  Number(process.env.APP_PLUGIN_WIDTH  ?? 520),
  pluginHeight: Number(process.env.APP_PLUGIN_HEIGHT ?? 560),
  isLocal:      process.env.NODE_ENV !== 'production',
} as const

/**
 * Dev modunda sırasıyla localhost → staging → production dener,
 * ilk yanıt veren URL'i döner.
 * Production build'de doğrudan production URL'i döner.
 */
export async function resolveApiUrl(): Promise<string> {
  if (!env.isLocal) return env.productionUrl

  const candidates = [env.localUrl, env.stagingUrl, env.productionUrl]

  for (const url of candidates) {
    try {
      const res = await fetch(url + '/health', { method: 'GET', signal: AbortSignal.timeout(1500) })
      if (res.ok) return url
    } catch {
      // Bu aday yanıt vermedi, bir sonrakini dene
    }
  }

  // Hiçbiri yanıt vermedi — production'a fall back
  return env.productionUrl
}