/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { FIGMA_PULL_V3_BODY_LIMIT, type IFigmaPullPayloadV3 } from '@contract/v3'
import type { SyncStage } from '@/types'
import { PullCollector } from './collector'
import type { IPullPayload, IVariableSource } from './interfaces'
import { FigmaPullSourceV3, type IPullSourceV3, type IPullV3Options, PullCollectorV3, PullLinksWriter } from './v3'

/**
 * Collects Figma variables into a pull payload and posts them to UISqueezy.
 */
export class PullService {
  static collect = PullCollector.collect

  /**
   * Shown when the collected JSON exceeds the backend body limit (Fastify default 1 MiB → 413).
   */
  static readonly TOO_LARGE_MESSAGE =
    'This Figma file has more variables than UISqueezy accepts in one pull (1 MB). ' +
    'Remove unused collections or split them into another file and try again.'

  /** The backend rejects bodies over 1 MiB with 413 (Fastify default). */
  private static readonly MAX_BODY_BYTES = 1024 * 1024

  /**
   * Reads the Figma variables and hands the payload to `send`, which posts it to UISqueezy
   * (plugin session or legacy API key; see code.ts). Returns the number of variables sent and
   * whatever `send` returned (the pull response).
   */
  static async pullAndSend<T>(
    projectId: string,
    send: (payload: IPullPayload) => Promise<T>,
    options?: { source?: IVariableSource; onProgress?: (message: string, stage?: SyncStage) => void },
  ): Promise<{ count: number; response: T }> {
    options?.onProgress?.('Reading Figma variables...', 'read')

    const payload = await PullCollector.collect(projectId, options?.source)
    const totalCount = PullService.countPayloadVariables(payload)

    if (totalCount === 0) {
      throw new Error('No variables found in this Figma file. Add some variables or run "Sync to Figma" first.')
    }

    if (PullService.utf8ByteLength(JSON.stringify(payload)) > PullService.MAX_BODY_BYTES) {
      throw new Error(PullService.TOO_LARGE_MESSAGE)
    }

    options?.onProgress?.(`Sending ${totalCount} variables to UISqueezy...`, 'send')
    const response = await send(payload)

    return { count: totalCount, response }
  }

  static readonly TOO_LARGE_V3_MESSAGE =
    'This Figma file has more variables and styles than UISqueezy accepts in one pull (5 MB). ' +
    'Remove unused collections or split them into another file and try again.'

  /**
   * Pull v3 for projects on the design tokens model: sends the file as Figma has it, then stores
   * the ids UISqueezy answered with on the variables and styles.
   */
  static async pullAndSendV3<
    T extends { report?: { tokenIds?: Record<string, string>; styleIds?: Record<string, string> } },
  >(
    send: (payload: IFigmaPullPayloadV3) => Promise<T>,
    options: IPullV3Options & { source?: IPullSourceV3; onProgress?: (message: string, stage?: SyncStage) => void },
  ): Promise<{ count: number; payload: IFigmaPullPayloadV3; response: T }> {
    options.onProgress?.('Reading Figma variables and styles...', 'read')
    const source = options.source ?? (await FigmaPullSourceV3.load())
    const payload = await PullCollectorV3.collect(source, options)
    const count = PullCollectorV3.count(payload)

    if (count === 0) {
      throw new Error('No variables or styles found in this Figma file. Add some or run "Sync to Figma" first.')
    }
    if (PullService.utf8ByteLength(JSON.stringify(payload)) > FIGMA_PULL_V3_BODY_LIMIT) {
      throw new Error(PullService.TOO_LARGE_V3_MESSAGE)
    }

    options.onProgress?.(`Sending ${count} variables and styles to UISqueezy...`, 'send')
    const response = await send(payload)
    PullLinksWriter.write(source, response?.report?.tokenIds, response?.report?.styleIds)
    return { count, payload, response }
  }

  private static countPayloadVariables(payload: IPullPayload): number {
    const colorGroupsCount = Object.values(payload.colorGroups).reduce((s, a) => s + a.length, 0)
    const collectionSnapshotCount = payload.figmaCollections.reduce((sum, collection) => {
      return sum + Math.max(collection.variables.length, collection.variables.length === 0 ? 1 : 0)
    }, 0)
    const legacyCount =
      payload.palette.length +
      payload.successColor.length +
      payload.warnColor.length +
      payload.infoColor.length +
      payload.errorColor.length +
      colorGroupsCount +
      payload.radii.length +
      payload.spacing.length +
      payload.shadow.length +
      payload.size.length +
      payload.breakpoint.length +
      payload.zIndices.length +
      (payload.typography
        ? (payload.typography.fontFamilyBody ? 1 : 0) +
          (payload.typography.fontFamilyHeading ? 1 : 0) +
          payload.typography.base.length +
          payload.typography.fontSizeHeading.length +
          payload.typography.fontSizeBody.length +
          payload.typography.letterSpacing.length +
          payload.typography.lineHeight.length +
          payload.typography.fontWeight.length +
          payload.typography.fontFamilyList.length +
          payload.typography.paragraphSpacing.length
        : 0)
    return Math.max(legacyCount, collectionSnapshotCount)
  }

  /** UTF-8 byte length without TextEncoder (not guaranteed on the Figma main thread). */
  private static utf8ByteLength(text: string): number {
    let bytes = 0
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i)
      if (code < 0x80) bytes += 1
      else if (code < 0x800) bytes += 2
      else if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
        bytes += 4
        i++
      } else bytes += 3
    }
    return bytes
  }
}
