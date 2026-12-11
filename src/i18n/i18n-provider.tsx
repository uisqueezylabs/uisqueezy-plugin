/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { createContext, type ReactNode, useCallback, useMemo, useState } from 'react'
import { usePluginMessage } from '@/hooks/usePluginMessage'
import type { Locale } from '@/types'
import { postToPlugin } from '@/utils'
import { Translator } from './translator'

export interface II18nContext {
  locale: Locale
  t: Translator['t']
  tn: Translator['tn']
  /** Switches the UI language and saves it for every Figma file on this computer. */
  setLocale: (locale: Locale) => void
}

const fallback = new Translator('en-US')
export const I18nContext = createContext<II18nContext>({
  locale: 'en-US',
  t: fallback.t,
  tn: fallback.tn,
  setLocale: () => {},
})

/** Holds the UI language: the one saved in Settings (sent with `init`), else the browser language. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() =>
    Translator.detect(typeof navigator === 'undefined' ? null : navigator.language),
  )

  usePluginMessage((message) => {
    if (message.type === 'init' && message.locale) setLocaleState(message.locale)
  })

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    postToPlugin({ type: 'set-locale', locale: next })
  }, [])

  const value = useMemo(() => {
    const translator = new Translator(locale)
    return { locale, t: translator.t, tn: translator.tn, setLocale }
  }, [locale, setLocale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
