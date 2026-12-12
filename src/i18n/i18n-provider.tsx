/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type ReactNode, useEffect } from 'react'
import { I18nextProvider } from 'react-i18next'
import { usePluginMessage } from '@/hooks/usePluginMessage'
import { postToPlugin } from '@/utils'
import { currentLocale, detectLocale, i18n } from './i18n'

/** Gives the UI the plugin's i18next instance; the language is the one saved in Settings (sent with `init`), else the browser's, which the plugin is told about so its messages match. */
export function I18nProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    void i18n.changeLanguage(detectLocale(typeof navigator === 'undefined' ? null : navigator.language))
  }, [])

  usePluginMessage((message) => {
    if (message.type !== 'init') return
    if (message.locale) void i18n.changeLanguage(message.locale)
    else postToPlugin({ type: 'set-locale', locale: currentLocale(), persist: false })
  })

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}
