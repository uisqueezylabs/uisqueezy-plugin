/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/** Small string helpers used across screens. */
export class StringText {
  static capitalize(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1)
  }

  /** `1 variable`, `2 variables`. */
  static plural(count: number, one: string, many: string): string {
    return `${count} ${count === 1 ? one : many}`
  }

  /** Upper-case first letter for an avatar; `?` when there is no value. */
  static initial(value: string | null | undefined): string {
    return (value || '?').charAt(0).toUpperCase()
  }

  /** `EDITOR` → `Editor`. */
  static sentenceCase(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
  }
}
