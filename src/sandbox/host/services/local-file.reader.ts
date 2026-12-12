/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPullPayloadV3 } from '@contract/v3'
import { FileIdentity } from '../../figma/file-identity'
import { FigmaPullSourceV3, PullCollectorV3 } from '../../pull'
import { uiMessenger } from '../messengers'

/**
 * Reads the open file as a pull v3 payload for the screens that show it in place (tokens,
 * collections, export, the difference count). Reads asked for while one is running share it, and
 * the UI hears how many variables are read so a large file shows progress instead of a still loader.
 */
export class LocalFileReader {
  private static running: Promise<IFigmaPullPayloadV3> | null = null

  /** `progress: false` when there is no UI to tell (Dev Mode code panel). */
  static read(options: { progress?: boolean } = {}): Promise<IFigmaPullPayloadV3> {
    if (!LocalFileReader.running) {
      LocalFileReader.running = LocalFileReader.load(options.progress !== false).finally(() => {
        LocalFileReader.running = null
      })
    }
    return LocalFileReader.running
  }

  private static async load(progress: boolean): Promise<IFigmaPullPayloadV3> {
    const startedAt = Date.now()
    const payload = await PullCollectorV3.collect(await FigmaPullSourceV3.load(), {
      uisqueezyFileId: FileIdentity.read() ?? '',
      fileName: figma.root.name,
      ...(progress
        ? {
            onVariables: (done: number, total: number) =>
              uiMessenger.send({ type: 'local-read-progress', done, total }),
          }
        : {}),
    })
    console.log('[UISqueezy] Read the open file:', {
      variables: payload.variables.length,
      ms: Date.now() - startedAt,
    })
    return payload
  }
}
