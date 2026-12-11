/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export { I18nContext, I18nProvider, type II18nContext } from './i18n-provider'
export {
  type ITranslate,
  LOCALE_NAMES,
  LOCALES,
  type MessageKey,
  type MessageParams,
  type Messages,
  type PluralKey,
  Translator,
} from './translator'
export { useI18n } from './useI18n'
