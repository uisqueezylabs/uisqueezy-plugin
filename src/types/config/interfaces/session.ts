/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

export interface IPluginSessionUser {
  id: string
  email: string
  name?: string
  image?: string
  organizationId?: string | null
}

export interface IPluginSession {
  accessToken: string
  refreshToken: string
  user: IPluginSessionUser
}
