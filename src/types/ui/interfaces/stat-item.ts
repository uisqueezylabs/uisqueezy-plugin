/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/** A labelled figure (stats, access rows); a `null` value shows `emptyText`. */
export interface IStatItem {
  label: string
  value: string | number | null
  emptyText?: string
}
