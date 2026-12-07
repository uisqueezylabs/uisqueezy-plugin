/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPluginSession } from '@/types'

export interface ISessionStore {
  read(): Promise<IPluginSession | null>
  /** Must persist the whole session in one write (refresh and access token together). */
  write(session: IPluginSession): Promise<void>
  clear(): Promise<void>
}
