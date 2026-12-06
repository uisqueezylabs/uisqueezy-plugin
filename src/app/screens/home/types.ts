// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IActionGate } from '@/app/plugin/permissions'

export type NoticeTone = 'info' | 'warning' | 'error'

/** A sync outcome line; `items` can be expanded, `total` counts items beyond the capped list. */
export interface IPushNotice {
  tone: NoticeTone
  text: string
  items?: string[]
  total?: number
}

/** A figure in the project card; a `null` value shows `emptyText`. */
export interface IHomeStat {
  label: string
  value: string | number | null
  emptyText?: string
}

export interface IHomeState {
  isSyncing: boolean
  isPulling: boolean
  isBusy: boolean
  isSignedIn: boolean
  isConfigured: boolean
  syncGate: IActionGate
  pullGate: IActionGate
  /** The gate whose message the screen shows, if any. */
  gate: IActionGate | null
  disableSync: boolean
  disablePull: boolean
  projectName: string
}
