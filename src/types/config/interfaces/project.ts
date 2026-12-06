/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

export interface IProjectConfig {
  projectId: string
  projectName?: string
}

/** `GET /organizations`: the organizations the user is a member of. */
export interface IOrganizationSummary {
  id: string
  name: string
}

export interface IProjectSummary {
  id: string
  name: string
  organizationId?: string | null
  isActive?: boolean
  deleted?: boolean
}
