/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPushAck } from '@contract'
import type { IFigmaPushAckV3 } from '@contract/v3'

export type PendingAck = IFigmaPushAck | IFigmaPushAckV3

export interface IPendingAckStore {
  load(projectId: string): Promise<PendingAck | null>
  save(projectId: string, ack: PendingAck): Promise<void>
  clear(projectId: string): Promise<void>
}
