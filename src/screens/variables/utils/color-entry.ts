/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IColorEntry } from '@/types'

/** True for a color without a tone number, shown under its Figma name. */
export function isNamedColorEntry(entry: IColorEntry): boolean {
  return entry.number === 0 && Boolean(entry.name)
}

/** Label of a color row: the Figma name for a named color, otherwise `group/number`. */
export function colorEntryLabel(groupLabel: string, entry: IColorEntry): string {
  return isNamedColorEntry(entry) ? (entry.name as string) : `${groupLabel}/${entry.number}`
}

/** Stable React key of a color row. */
export function colorEntryKey(entry: IColorEntry): string {
  return entry.id ?? (isNamedColorEntry(entry) ? `name:${entry.name}` : `number:${entry.number}`)
}
