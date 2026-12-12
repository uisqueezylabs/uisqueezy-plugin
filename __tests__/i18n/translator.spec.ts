/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { ApiErrorFactory } from '@/api/http/api-error.factory'
import { detectLocale, i18n, LOCALES, translatorFor } from '@/i18n'
import deDE from '@/i18n/locales/de-DE.json'
import enUS from '@/i18n/locales/en-US.json'
import ruRU from '@/i18n/locales/ru-RU.json'
import trTR from '@/i18n/locales/tr-TR.json'

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/

/** Every dotted message key of a locale file; plural forms (`_one`, `_few`…) count as one key. */
function keys(node: object, prefix = ''): string[] {
  const all = Object.entries(node).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return typeof value === 'string' ? [path.replace(PLURAL_SUFFIX, '')] : keys(value, path)
  })
  return [...new Set(all)]
}

describe('i18n', () => {
  it('detects the closest supported language and falls back to English', () => {
    expect(detectLocale('tr')).toBe('tr-TR')
    expect(detectLocale('de-AT')).toBe('de-DE')
    expect(detectLocale('ru-RU')).toBe('ru-RU')
    expect(detectLocale('fr-FR')).toBe('en-US')
    expect(detectLocale(null)).toBe('en-US')
  })

  it('translates and fills in parameters', () => {
    expect(translatorFor('tr-TR').t('nav.settings')).toBe('Ayarlar')
    expect(translatorFor('en-US').t('home.connectedProjectAs', { email: 'a@b.co' })).toBe('Connected project · a@b.co')
  })

  it('picks plural forms per language', () => {
    const en = translatorFor('en-US')
    expect(en.tn('home.areas.tokenCount', 1)).toBe('1 token')
    expect(en.tn('home.areas.tokenCount', 5)).toBe('5 tokens')
    const ru = translatorFor('ru-RU')
    expect(ru.tn('home.areas.tokenCount', 1)).toBe('1 токен')
    expect(ru.tn('home.areas.tokenCount', 3)).toBe('3 токена')
    expect(ru.tn('home.areas.tokenCount', 11)).toBe('11 токенов')
  })

  it('follows the current language in plugin messages', async () => {
    await i18n.changeLanguage('tr-TR')
    try {
      expect(ApiErrorFactory.describe(429, {})).toBe('Çok fazla istek. Biraz bekleyip tekrar dene.')
    } finally {
      await i18n.changeLanguage('en-US')
    }
    expect(ApiErrorFactory.describe(429, {})).toBe('Too many requests. Wait a moment and try again.')
  })

  it('has every English message in every language', () => {
    const english = keys(enUS)
    for (const messages of [trTR, deDE, ruRU]) expect(keys(messages)).toEqual(english)
    expect(LOCALES).toHaveLength(4)
  })
})
