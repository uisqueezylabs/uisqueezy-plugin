/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/** Compatibility barrel: prefer domain `interfaces/` for new code. */
export type {
  DeviceLoginResult,
  ICreatedLoginSession,
  IDeviceLoginOptions,
  ILoginPollResponse,
} from '../auth/interfaces'
export type { IApiClient, IApiClientOptions, IRequestOptions, ISessionStore } from '../client/interfaces'
export type { HttpMethod, IErrorEnvelope, IHttpTransportOptions, ISendOptions, ITokenPair } from '../http/interfaces'
