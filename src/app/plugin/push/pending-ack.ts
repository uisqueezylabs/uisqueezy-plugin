// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

/**
 * An ack the backend did not take yet (402 not enough credits, offline, 429/5xx). The Figma file
 * is already written; the ack is sent again later. Acks are idempotent, and a newer push for the
 * same project replaces the stored one (it describes the newer state of the same variables).
 */

import type { IFigmaPushAck } from '../../../contract'
import { env } from '../env'

export interface IPendingAckStore {
  load(projectId: string): Promise<IFigmaPushAck | null>
  save(projectId: string, ack: IFigmaPushAck): Promise<void>
  clear(projectId: string): Promise<void>
}

const keyFor = (projectId: string) => `${env.storageKey}:pending-ack:${projectId}`

export const figmaPendingAckStore: IPendingAckStore = {
  async load(projectId) {
    try {
      const raw = await figma.clientStorage.getAsync(keyFor(projectId))
      if (!raw) return null
      const parsed = JSON.parse(raw as string) as IFigmaPushAck
      return parsed?.schemaVersion === 2 && Array.isArray(parsed.results) ? parsed : null
    } catch {
      return null
    }
  },
  async save(projectId, ack) {
    await figma.clientStorage.setAsync(keyFor(projectId), JSON.stringify(ack))
  },
  async clear(projectId) {
    await figma.clientStorage.deleteAsync(keyFor(projectId))
  },
}
