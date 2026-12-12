/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import i18next, { type TOptions } from 'i18next'
import type { Locale } from '@/types'
import deDE from './locales/de-DE.json'
import enUS from './locales/en-US.json'
import ruRU from './locales/ru-RU.json'
import trTR from './locales/tr-TR.json'

type Join<A extends string, B extends string> = A extends '' ? B : `${A}.${B}`
type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? Join<P, K> : Leaves<T[K], Join<P, K>>
}[keyof T & string]
type AllKeys = Leaves<typeof enUS>
type PluralSuffix = `_${Intl.LDMLPluralRule}`

/** Dotted key of a plain message in `locales/en-US.json`, e.g. `nav.home`. */
export type MessageKey = Exclude<AllKeys, `${string}${PluralSuffix}`>
/** Dotted key of a plural message (`key_one`, `key_other` in the JSON), e.g. `home.areas.tokenCount`. */
export type PluralKey = AllKeys extends infer K ? (K extends `${infer Base}_other` ? Base : never) : never
export type MessageParams = Record<string, string | number>

/** The translate functions a pure helper needs: `useI18n()` in components, `translatorFor(locale)` elsewhere. */
export interface ITranslate {
  t: (key: MessageKey, params?: MessageParams) => string
  /** Plural message for `count` (i18next picks `_one`, `_few`, `_many` or `_other`); `{{count}}` is filled in. */
  tn: (key: PluralKey, count: number, params?: MessageParams) => string
}

export const LOCALES: readonly Locale[] = ['en-US', 'tr-TR', 'de-DE', 'ru-RU']

/** Each language's own name, for the language picker. */
export const LOCALE_NAMES: Record<Locale, string> = {
  'en-US': 'English',
  'tr-TR': 'Türkçe',
  'de-DE': 'Deutsch',
  'ru-RU': 'Русский',
}

/** The plugin's i18next instance; messages are bundled, so it is ready as soon as this module loads. */
export const i18n = i18next.createInstance()
void i18n.init({
  initAsync: false,
  lng: 'en-US',
  fallbackLng: 'en-US',
  supportedLngs: [...LOCALES],
  resources: {
    'en-US': { translation: enUS },
    'tr-TR': { translation: trTR },
    'de-DE': { translation: deDE },
    'ru-RU': { translation: ruRU },
  },
  interpolation: { escapeValue: false },
  returnNull: false,
})

/** The supported language closest to a browser language tag (`tr`, `de-AT`); English otherwise. */
export function detectLocale(language: string | null | undefined): Locale {
  const prefix = (language ?? '').toLowerCase().slice(0, 2)
  return LOCALES.find((locale) => locale.slice(0, 2).toLowerCase() === prefix) ?? 'en-US'
}

/** `t` / `tn` bound to one language, for pure helpers, tests and code outside React. */
export function translatorFor(locale: Locale): ITranslate {
  const fixed = i18n.getFixedT(locale)
  const translate = fixed as unknown as (key: string, options?: TOptions) => string
  return {
    t: (key, params) => translate(key, params),
    tn: (key, count, params) => translate(key, { ...params, count }),
  }
}

/** English translator, for text that must stay English (tests, logs). */
export const EN: ITranslate = translatorFor('en-US')

/** Follows the instance's current language: the default for pure helpers, in the UI and in the plugin sandbox. */
export const CURRENT: ITranslate = {
  t: (key, params) => (i18n.t as unknown as (key: string, options?: TOptions) => string)(key, params),
  tn: (key, count, params) =>
    (i18n.t as unknown as (key: string, options?: TOptions) => string)(key, { ...params, count }),
}

/** The current language as a supported locale, for dates and numbers. */
export function currentLocale(): Locale {
  return detectLocale(i18n.resolvedLanguage ?? i18n.language)
}
