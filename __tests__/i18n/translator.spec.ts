/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { LOCALES, Translator } from '@/i18n'
import { deDE } from '@/i18n/locales/de-DE'
import { enUS } from '@/i18n/locales/en-US'
import { ruRU } from '@/i18n/locales/ru-RU'
import { trTR } from '@/i18n/locales/tr-TR'

/** Every dotted leaf path of a message tree (plural entries count as one leaf). */
function keys(node: object, prefix = ''): string[] {
  return Object.entries(node).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string') return [path]
    return 'other' in value ? [path] : keys(value, path)
  })
}

describe('Translator', () => {
  it('detects the closest supported language and falls back to English', () => {
    expect(Translator.detect('tr')).toBe('tr-TR')
    expect(Translator.detect('de-AT')).toBe('de-DE')
    expect(Translator.detect('ru-RU')).toBe('ru-RU')
    expect(Translator.detect('fr-FR')).toBe('en-US')
    expect(Translator.detect(null)).toBe('en-US')
  })

  it('translates and fills in parameters', () => {
    expect(new Translator('tr-TR').t('nav.settings')).toBe('Ayarlar')
    expect(new Translator('en-US').t('home.connectedProjectAs', { email: 'a@b.co' })).toBe('Connected project · a@b.co')
  })

  it('picks plural forms per language', () => {
    const en = new Translator('en-US')
    expect(en.tn('home.areas.tokenCount', 1)).toBe('1 token')
    expect(en.tn('home.areas.tokenCount', 5)).toBe('5 tokens')
    const ru = new Translator('ru-RU')
    expect(ru.tn('home.areas.tokenCount', 1)).toBe('1 токен')
    expect(ru.tn('home.areas.tokenCount', 3)).toBe('3 токена')
    expect(ru.tn('home.areas.tokenCount', 11)).toBe('11 токенов')
  })

  it('has every English message in every language', () => {
    const english = keys(enUS)
    for (const messages of [trTR, deDE, ruRU]) expect(keys(messages)).toEqual(english)
    expect(LOCALES).toHaveLength(4)
  })
})
