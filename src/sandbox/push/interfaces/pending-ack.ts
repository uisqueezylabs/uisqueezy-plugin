/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type { IFigmaPushAck } from '@contract'

export interface IPendingAckStore {
  load(projectId: string): Promise<IFigmaPushAck | null>
  save(projectId: string, ack: IFigmaPushAck): Promise<void>
  clear(projectId: string): Promise<void>
}
