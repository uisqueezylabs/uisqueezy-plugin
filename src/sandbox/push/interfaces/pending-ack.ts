/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPushAck } from '@contract'

export interface IPendingAckStore {
  load(projectId: string): Promise<IFigmaPushAck | null>
  save(projectId: string, ack: IFigmaPushAck): Promise<void>
  clear(projectId: string): Promise<void>
}
