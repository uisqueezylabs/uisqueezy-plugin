// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

/** `1 variable`, `2 variables`. */
export function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`
}

/** Upper-case first letter for an avatar; `?` when there is no value. */
export function initial(value: string | null | undefined): string {
  return (value || '?').charAt(0).toUpperCase()
}

/** `EDITOR` → `Editor`. */
export function sentenceCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
}
