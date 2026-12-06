/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type { IRequestOptions } from '@/api'

export type RequestFn = <T>(path: string, options?: IRequestOptions) => Promise<T>

/** How push talks to UISqueezy: the plugin session's API client. */
export interface IPushTransport {
  request: RequestFn
}
