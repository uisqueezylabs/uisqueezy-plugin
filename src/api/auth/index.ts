/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { DeviceLoginFlow } from './device-login.flow'

export type {
  DeviceLoginResult,
  ICreatedLoginSession,
  IDeviceLoginOptions,
  ILoginPollResponse,
} from './interfaces'
export { DeviceLoginFlow }

export const CREATE_SESSION_TIMEOUT_MS = DeviceLoginFlow.CREATE_SESSION_TIMEOUT_MS
export const LOGIN_MESSAGES = DeviceLoginFlow.MESSAGES
