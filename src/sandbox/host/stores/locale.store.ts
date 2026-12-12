/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { Locale } from '@/types'
import { env } from '../../env'

const LOCALES: readonly Locale[] = ['en-US', 'tr-TR', 'de-DE', 'ru-RU']

/**
 * Persists the plugin language in `figma.clientStorage` (shared by every file on this computer).
 */
export class LocaleStore {
  private readonly storageKey = `${env.storageKey}:locale`

  static isLocale(value: unknown): value is Locale {
    return typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
  }

  async load(): Promise<Locale | null> {
    const value = await figma.clientStorage.getAsync(this.storageKey).catch(() => null)
    return LocaleStore.isLocale(value) ? value : null
  }

  async save(locale: Locale): Promise<void> {
    if (!LocaleStore.isLocale(locale)) return
    await figma.clientStorage.setAsync(this.storageKey, locale).catch(() => undefined)
  }
}

export const localeStore = new LocaleStore()
