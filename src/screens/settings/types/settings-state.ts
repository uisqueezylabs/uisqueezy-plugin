/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IActionGate } from '@/shared'
import type { IOrganizationSummary, IPluginSessionUser, IProjectSummary } from '@/types'

export interface ISettingsState {
  isSignedIn: boolean
  user: IPluginSessionUser | undefined
  activeProject: IProjectSummary | undefined
  organizations: IOrganizationSummary[]
  /** The selected organization, or `''` when it is not in the list. */
  organizationId: string
  syncGate: IActionGate
  canSync: boolean
  /** Read-only members can save the project choice but not sync. */
  saveOnly: boolean
}
