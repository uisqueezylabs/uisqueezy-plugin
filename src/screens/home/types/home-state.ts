/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IActionGate } from '@/shared'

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
