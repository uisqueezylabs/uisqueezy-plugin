// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

export type Screen = 'home' | 'variables' | 'collections' | 'settings'
export type StatusType = 'idle' | 'syncing' | 'reviewing' | 'pulling' | 'success' | 'pull-success' | 'error'

export type NoticeTone = 'info' | 'warning' | 'error'

/** A labelled figure (stats, access rows); a `null` value shows `emptyText`. */
export interface IStatItem {
  label: string
  value: string | number | null
  emptyText?: string
}
