// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IActionGate } from '@/app/plugin/permissions'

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
