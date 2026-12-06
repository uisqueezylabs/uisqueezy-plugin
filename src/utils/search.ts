// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/** Case-insensitive substring match against any of `values`; a blank query matches everything. */
export function matchesQuery(query: string, ...values: Array<string | number | null | undefined>): boolean {
  if (!query.trim()) return true
  const normalized = query.toLowerCase()
  return values.some((value) =>
    String(value ?? '')
      .toLowerCase()
      .includes(normalized),
  )
}
