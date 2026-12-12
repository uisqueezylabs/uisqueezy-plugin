/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Languages } from 'lucide-react'
import { LOCALE_NAMES, LOCALES, useI18n } from '@/i18n'
import type { Locale } from '@/types'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui'
import { cn } from '@/utils/cn'

interface ILanguageSelectProps {
  className?: string
}

/** Plugin language picker; each language is listed in its own name. */
export function LanguageSelect({ className }: ILanguageSelectProps) {
  const { locale, setLocale, t } = useI18n()
  return (
    <Select value={locale} onValueChange={(value) => setLocale(value as Locale)}>
      <SelectTrigger aria-label={t('settings.language.title')} className={cn('h-9 text-xs', className)}>
        <Languages size={14} aria-hidden="true" />
        <span className="flex-1 truncate text-left">
          <SelectValue>{LOCALE_NAMES[locale]}</SelectValue>
        </span>
      </SelectTrigger>
      <SelectContent>
        {LOCALES.map((item) => (
          <SelectItem key={item} value={item}>
            {LOCALE_NAMES[item]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
