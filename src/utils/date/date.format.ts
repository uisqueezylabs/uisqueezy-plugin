/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Local date/time labels for sync and collection UIs. */
export class DateFormat {
  private static readonly MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

  /**
   * Formats a Date into a human-readable last-synced string.
   *
   * Examples:
   *   Today at 14:05
   *   Yesterday at 09:30
   *   Apr 18 at 11:20
   *   Jan 3, 2025 at 08:00
   */
  static syncTime(date: Date): string {
    const now = new Date()

    const pad = (n: number) => String(n).padStart(2, '0')
    const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`

    const isToday =
      date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate()

    if (isToday) return `Today at ${time}`

    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    const isYesterday =
      date.getFullYear() === yesterday.getFullYear() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getDate() === yesterday.getDate()

    if (isYesterday) return `Yesterday at ${time}`

    const month = DateFormat.MONTHS[date.getMonth()]
    const day = date.getDate()

    if (date.getFullYear() === now.getFullYear()) {
      return `${month} ${day} at ${time}`
    }

    return `${month} ${day}, ${date.getFullYear()} at ${time}`
  }

  /** Short local date and time, e.g. `Mar 4, 10:20 AM`. */
  static shortDateTime(value: string | Date): string {
    return new Date(value).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }
}
