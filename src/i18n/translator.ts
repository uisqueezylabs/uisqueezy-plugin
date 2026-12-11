/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { Locale } from '@/types'
import { deDE } from './locales/de-DE'
import { enUS } from './locales/en-US'
import { ruRU } from './locales/ru-RU'
import { trTR } from './locales/tr-TR'

/** Same shape as the English messages, every leaf a string (other languages fill it in). */
export type Messages = DeepStrings<typeof enUS>
type DeepStrings<T> = {
  [K in keyof T]: T[K] extends string ? string : T[K] extends PluralEntry ? PluralMessage : DeepStrings<T[K]>
}
/** Plural forms of one message; languages add the forms Intl.PluralRules gives them (Russian: few, many). */
type PluralMessage = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }

/** A plural entry: `other` is required, `one`, `few` and `many` follow Intl.PluralRules. */
type PluralEntry = { other: string }

type Join<A extends string, B extends string> = A extends '' ? B : `${A}.${B}`
type Paths<T, P extends string = '', Leaf = string> = {
  [K in keyof T & string]: T[K] extends Leaf
    ? Join<P, K>
    : T[K] extends PluralEntry
      ? never
      : Paths<T[K], Join<P, K>, Leaf>
}[keyof T & string]
type PluralPaths<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? never
    : T[K] extends PluralEntry
      ? Join<P, K>
      : PluralPaths<T[K], Join<P, K>>
}[keyof T & string]

/** Dotted key of a plain message, e.g. `nav.home`. */
export type MessageKey = Paths<typeof enUS>
/** Dotted key of a plural message, e.g. `home.areas.tokenCount`. */
export type PluralKey = PluralPaths<typeof enUS>
export type MessageParams = Record<string, string | number>

/** The translate functions a pure helper needs (`useI18n()` or `new Translator(locale)`). */
export type ITranslate = Pick<Translator, 't' | 'tn'>

export const LOCALES: readonly Locale[] = ['en-US', 'tr-TR', 'de-DE', 'ru-RU']

/** Each language's own name, for the language picker. */
export const LOCALE_NAMES: Record<Locale, string> = {
  'en-US': 'English',
  'tr-TR': 'Türkçe',
  'de-DE': 'Deutsch',
  'ru-RU': 'Русский',
}

const CATALOG: Record<Locale, Messages> = { 'en-US': enUS, 'tr-TR': trTR, 'de-DE': deDE, 'ru-RU': ruRU }

/** Translates message keys for one language; missing entries fall back to English, then to the key. */
export class Translator {
  private readonly plurals: Intl.PluralRules

  constructor(readonly locale: Locale) {
    this.plurals = new Intl.PluralRules(locale)
  }

  /** The supported language closest to a browser language tag (`tr`, `de-AT`); English otherwise. */
  static detect(language: string | null | undefined): Locale {
    const prefix = (language ?? '').toLowerCase().slice(0, 2)
    return LOCALES.find((locale) => locale.slice(0, 2).toLowerCase() === prefix) ?? 'en-US'
  }

  t = (key: MessageKey, params?: MessageParams): string => {
    const text = Translator.lookup(CATALOG[this.locale], key) ?? Translator.lookup(enUS, key)
    return typeof text === 'string' ? Translator.format(text, params) : key
  }

  /** Plural message for `count`; `{count}` in the text is replaced with the number. */
  tn = (key: PluralKey, count: number, params?: MessageParams): string => {
    const entry = (Translator.lookup(CATALOG[this.locale], key) ?? Translator.lookup(enUS, key)) as
      | Record<string, string>
      | undefined
    if (!entry || typeof entry !== 'object') return key
    const text = entry[this.plurals.select(count)] ?? entry.other ?? key
    return Translator.format(text, { count, ...params })
  }

  private static lookup(messages: unknown, key: string): unknown {
    let node: unknown = messages
    for (const part of key.split('.')) {
      if (!node || typeof node !== 'object') return undefined
      node = (node as Record<string, unknown>)[part]
    }
    return node
  }

  private static format(text: string, params?: MessageParams): string {
    if (!params) return text
    return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match))
  }
}
