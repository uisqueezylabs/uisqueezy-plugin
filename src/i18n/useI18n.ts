/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { Locale } from '@/types'
import { postToPlugin } from '@/utils'
import { detectLocale, type ITranslate, translatorFor } from './i18n'

export interface II18n extends ITranslate {
  locale: Locale
  /** Switches the UI language and saves it for every Figma file on this computer. */
  setLocale: (locale: Locale) => void
}

/** Current language, `t` / `tn` for messages and `setLocale` for the Settings picker; re-renders when the language changes. */
export function useI18n(): II18n {
  const { i18n } = useTranslation()
  const locale = detectLocale(i18n.resolvedLanguage ?? i18n.language)

  const setLocale = useCallback(
    (next: Locale) => {
      void i18n.changeLanguage(next)
      postToPlugin({ type: 'set-locale', locale: next })
    },
    [i18n],
  )

  return useMemo(() => ({ locale, ...translatorFor(locale), setLocale }), [locale, setLocale])
}
