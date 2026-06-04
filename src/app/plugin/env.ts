// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

const PRODUCTION_URL = process.env.APP_API_BASE_URL ?? 'https://uisqueezy-api-production.up.railway.app'
const STAGING_URL    = 'https://uisqueezy-api-staging.up.railway.app'
const LOCAL_URL      = 'http://localhost:5001'

export const env = {
  productionUrl: PRODUCTION_URL,
  stagingUrl:    STAGING_URL,
  localUrl:      LOCAL_URL,
  apiBaseUrl:    PRODUCTION_URL,
  storageKey:    process.env.APP_STORAGE_KEY  ?? 'uisqueezy_config',
  pluginName:    process.env.APP_PLUGIN_NAME  ?? 'UISqueezy',
  pluginWidth:   Number(process.env.APP_PLUGIN_WIDTH  ?? 520),
  pluginHeight:  Number(process.env.APP_PLUGIN_HEIGHT ?? 560),
  isLocal:       process.env.NODE_ENV !== 'production',
} as const

/**
 * Dev modunda sırasıyla localhost → staging → production dener.
 * Herhangi bir HTTP yanıtı (4xx dahil) "sunucu ayakta" sayılır.
 * Yalnızca network hatası (bağlanamama) adayı eler.
 * Production build'de doğrudan production URL döner.
 */
export async function resolveApiUrl(): Promise<string> {
  if (!env.isLocal) return env.productionUrl

  const candidates = [env.localUrl, env.stagingUrl]

  for (const url of candidates) {
    try {
      // Herhangi bir endpoint'e istek at — sunucu ayaktaysa yanıt verir.
      // 401/403/404 olsa bile ok, network hatası değil.
      await fetch(url + '/api/v1/figma/tokens/__ping', {
        method: 'GET',
        signal: AbortSignal.timeout(1500),
      })
      return url
    } catch {
      // Network hatası — bu aday kapalı, devam et
    }
  }

  return env.productionUrl
}