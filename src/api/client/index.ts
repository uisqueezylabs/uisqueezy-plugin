/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ApiClient } from './api.client'

export type { IApiClient, IApiClientOptions, IApiTextResponse, IRequestOptions, ISessionStore } from './interfaces'
export { ApiClient }

export const PLUGIN_VERSION_HEADER = ApiClient.VERSION_HEADER
