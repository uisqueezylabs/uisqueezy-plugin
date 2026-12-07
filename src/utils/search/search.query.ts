/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Case-insensitive text matching for filter UIs. */
export class SearchQuery {
  /** Substring match against any of `values`; a blank query matches everything. */
  static matches(query: string, ...values: Array<string | number | null | undefined>): boolean {
    if (!query.trim()) return true
    const normalized = query.toLowerCase()
    return values.some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(normalized),
    )
  }
}
