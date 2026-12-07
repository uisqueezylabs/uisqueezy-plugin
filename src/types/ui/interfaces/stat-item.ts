/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** A labelled figure (stats, access rows); a `null` value shows `emptyText`. */
export interface IStatItem {
  label: string
  value: string | number | null
  emptyText?: string
}
