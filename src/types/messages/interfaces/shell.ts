/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { Locale } from '@/types/ui'

export interface IErrorMessage {
  type: 'error'
  message: string
}

/** Step of a pull (read, send) or a sync (fetch, check, write, record), for the progress screen. */
export type SyncStage = 'read' | 'send' | 'fetch' | 'check' | 'write' | 'record'

export interface IProgressMessage {
  type: 'progress'
  message: string
  stage?: SyncStage
}

/** How far a read of the open file is (large files take a few seconds). */
export interface ILocalReadProgressMessage {
  type: 'local-read-progress'
  done: number
  total: number
}

export interface ICancelMessage {
  type: 'cancel'
}

export interface ICopyMessage {
  type: 'copy'
  text: string
}

export interface IDisconnectMessage {
  type: 'disconnect'
}

/** Saves the language picked in Settings for every Figma file on this computer. */
export interface ISetLocaleMessage {
  type: 'set-locale'
  locale: Locale
  /** `false` only tells the plugin which language the UI picked (browser default); nothing is saved. */
  persist?: boolean
}

export interface IResizeUIMessage {
  type: 'resize-ui'
  width: number
  height: number
  persist?: boolean
}
