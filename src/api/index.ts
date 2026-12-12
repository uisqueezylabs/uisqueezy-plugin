/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export { CREATE_SESSION_TIMEOUT_MS, DeviceLoginFlow, LOGIN_MESSAGES } from './auth'
export { ApiClient, PLUGIN_VERSION_HEADER } from './client'
export {
  ApiError,
  NETWORK_ERROR_MESSAGE,
  NetworkError,
  ReauthRequiredError,
  SESSION_ENDED_MESSAGE,
  SIGN_IN_REQUIRED_MESSAGE,
} from './errors'
export { ApiErrorFactory, DEFAULT_TIMEOUT_MS, HttpTransport, Jwt, ResponseEnvelope } from './http'
export { REFRESH_LEEWAY_MS, REFRESH_RETRY_WINDOW_MS, SessionManager } from './session'
export type {
  DeviceLoginResult,
  HttpMethod,
  IApiClient,
  IApiClientOptions,
  IApiTextResponse,
  IDeviceLoginOptions,
  IErrorEnvelope,
  IHttpTransportOptions,
  IRequestOptions,
  ISendOptions,
  ISessionStore,
  ITokenPair,
} from './types'
