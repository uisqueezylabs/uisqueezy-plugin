/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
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
