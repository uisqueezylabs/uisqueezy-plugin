/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useContext } from 'react'
import { I18nContext, type II18nContext } from './i18n-provider'

/** Current language, `t` / `tn` for messages and `setLocale` for the Settings picker. */
export function useI18n(): II18nContext {
  return useContext(I18nContext)
}
