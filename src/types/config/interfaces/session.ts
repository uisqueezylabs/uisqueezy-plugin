/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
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
