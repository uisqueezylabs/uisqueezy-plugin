/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import { DeviceLoginFlow } from './device-login.flow'

export { DeviceLoginFlow }
export type {
  DeviceLoginResult,
  ICreatedLoginSession,
  IDeviceLoginOptions,
  ILoginPollResponse,
} from './interfaces'

export const CREATE_SESSION_TIMEOUT_MS = DeviceLoginFlow.CREATE_SESSION_TIMEOUT_MS
export const LOGIN_MESSAGES = DeviceLoginFlow.MESSAGES
