// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IActionGate } from '@plugin/permissions'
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
