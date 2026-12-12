/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT, currentLocale, type ITranslate } from '@/i18n'

/** Local date/time labels for sync and collection UIs, in the UI language. */
export class DateFormat {
  /**
   * Formats a Date into a human-readable last-synced string, e.g. `Today at 14:05`, `Yesterday at 09:30`,
   * `Apr 18 at 11:20` or `Jan 3, 2025 at 08:00` (words and month names follow the UI language).
   */
  static syncTime(date: Date, { t }: ITranslate = CURRENT, locale: string = currentLocale()): string {
    const now = new Date()

    const pad = (n: number) => String(n).padStart(2, '0')
    const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`

    const sameDay = (a: Date, b: Date) =>
      a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

    if (sameDay(date, now)) return t('sync.today', { time })

    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    if (sameDay(date, yesterday)) return t('sync.yesterday', { time })

    const day = date.toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
      ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
    })
    return t('sync.onDate', { date: day, time })
  }

  /** Short local date and time, e.g. `Mar 4, 10:20 AM`. */
  static shortDateTime(value: string | Date): string {
    return new Date(value).toLocaleString(currentLocale(), {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }
}
