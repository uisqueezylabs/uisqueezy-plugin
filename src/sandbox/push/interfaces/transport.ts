/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IRequestOptions } from '@/api'

export type RequestFn = <T>(path: string, options?: IRequestOptions) => Promise<T>

/** How push talks to UISqueezy: the plugin session's API client. */
export interface IPushTransport {
  request: RequestFn
}
