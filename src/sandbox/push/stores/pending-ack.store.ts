/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

/**
 * An ack the backend did not take yet (402 not enough credits, offline, 429/5xx). The Figma file
 * is already written; the ack is sent again later. Acks are idempotent, and a newer push for the
 * same project replaces the stored one (it describes the newer state of the same variables).
 */

import { FIGMA_PUSH_SCHEMA_VERSION } from '@contract'
import { FIGMA_PUSH_V3_SCHEMA_VERSION } from '@contract/v3'
import { env } from '../../env'
import type { IPendingAckStore, PendingAck } from '../interfaces'

/**
 * Persists push acks in `figma.clientStorage` until UISqueezy accepts them.
 */
export class PendingAckStore implements IPendingAckStore {
  private keyFor(projectId: string): string {
    return `${env.storageKey}:pending-ack:${projectId}`
  }

  async load(projectId: string): Promise<PendingAck | null> {
    try {
      const raw = await figma.clientStorage.getAsync(this.keyFor(projectId))
      if (!raw) return null
      const parsed = JSON.parse(raw as string) as PendingAck
      const known =
        parsed?.schemaVersion === FIGMA_PUSH_SCHEMA_VERSION || parsed?.schemaVersion === FIGMA_PUSH_V3_SCHEMA_VERSION
      return known && Array.isArray(parsed.results) ? parsed : null
    } catch {
      return null
    }
  }

  async save(projectId: string, ack: PendingAck): Promise<void> {
    await figma.clientStorage.setAsync(this.keyFor(projectId), JSON.stringify(ack))
  }

  async clear(projectId: string): Promise<void> {
    await figma.clientStorage.deleteAsync(this.keyFor(projectId))
  }
}

export const figmaPendingAckStore: IPendingAckStore = new PendingAckStore()
