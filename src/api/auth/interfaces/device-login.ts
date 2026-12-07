/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPluginSession, IPluginSessionUser } from '@/types'

export interface ICreatedLoginSession {
  sessionId: string
  userCode?: string
  verificationUrl: string
  expiresAt?: string
  pollInterval?: number
}

export interface ILoginPollResponse {
  status: 'pending' | 'authorized' | 'consumed' | 'expired' | string
  accessToken?: string
  refreshToken?: string
  user?: IPluginSessionUser
}

export type DeviceLoginResult =
  | { status: 'authorized'; session: IPluginSession }
  | { status: 'expired' | 'consumed'; message: string }
  | { status: 'cancelled' }

export interface IDeviceLoginOptions {
  /** API root including the version, e.g. https://api.example.com/api/v1 */
  baseUrl: string
  openUrl: (url: string) => void
  onProgress: (message: string) => void
  /** True once the user started another sign in or signed out; the loop stops quietly. */
  isCancelled?: () => boolean
  fetch?: typeof fetch
  now?: () => number
  sleep?: (ms: number) => Promise<void>
}
