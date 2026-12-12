/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Compatibility barrel: prefer domain `interfaces/` for new code. */
export type {
  DeviceLoginResult,
  ICreatedLoginSession,
  IDeviceLoginOptions,
  ILoginPollResponse,
} from '../auth/interfaces'
export type {
  IApiClient,
  IApiClientOptions,
  IApiTextResponse,
  IRequestOptions,
  ISessionStore,
} from '../client/interfaces'
export type { HttpMethod, IErrorEnvelope, IHttpTransportOptions, ISendOptions, ITokenPair } from '../http/interfaces'
