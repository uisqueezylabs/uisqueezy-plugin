/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { HttpTransport } from './http.transport'

export { ApiErrorFactory } from './api-error.factory'
export type { HttpMethod, IErrorEnvelope, IHttpTransportOptions, ISendOptions, ITokenPair } from './interfaces'
export { Jwt } from './jwt'
export { ResponseEnvelope } from './response.envelope'
export { HttpTransport }

export const DEFAULT_TIMEOUT_MS = HttpTransport.DEFAULT_TIMEOUT_MS
