/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { DevCodegen } from '@/shared/dev-mode'
import type { PluginMessage } from '@/types'
import { HostErrorReporter } from '../host/errors/host-error.reporter'
import { uiMessenger } from '../host/messengers'
import { DevTokenIndex } from './dev-token.index'
import { SelectionInspector } from './selection.inspector'

/** Messages that write to the file or to UISqueezy: never handled in Dev Mode (read only). */
const WRITES = new Set<PluginMessage['type']>([
  'sync',
  'push-apply',
  'push-cancel',
  'pull',
  'create-project',
  'renew-file-identity',
  'save-local-token',
  'delete-local-token',
  'save-config',
  'start-plugin-login',
  'select-organization',
  'plugin-logout',
  'disconnect',
  'run-export',
  'run-export-bundle',
  'fetch-sync-diff',
  'fetch-module',
  'fetch-collections',
  'fetch-collection-detail',
])

/**
 * Figma Dev Mode: the Inspect panel (selected layers' tokens, the file's tokens) and the code panel
 * (token-bound CSS or SCSS). Read only: nothing is written to the file or sent to UISqueezy.
 */
export class DevModeHost {
  static isDev(): boolean {
    return figma.editorType === 'dev'
  }

  static isCodegen(): boolean {
    return figma.editorType === 'dev' && figma.mode === 'codegen'
  }

  static blocks(msg: PluginMessage): boolean {
    return WRITES.has(msg.type)
  }

  /** Code panel: no UI, Figma asks for each selected layer. */
  static startCodegen(): void {
    figma.codegen.on('generate', async ({ node, language }) => {
      const names = await DevTokenIndex.names({ progress: false })
      const inspected = await SelectionInspector.node(node, names)
      return DevCodegen.sections(inspected, language === 'scss' ? 'scss' : 'css')
    })
  }

  /** Inspect panel: tells the UI about the selection now and on every change. */
  static watchSelection(): void {
    figma.on('selectionchange', () => void DevModeHost.sendSelection())
    void DevModeHost.sendSelection()
  }

  static async sendSelection(): Promise<void> {
    try {
      const names = await DevTokenIndex.names()
      uiMessenger.send({ type: 'inspect-selection', selection: await SelectionInspector.selection(names) })
    } catch (err) {
      HostErrorReporter.report(err)
    }
  }

  static async sendNames(): Promise<void> {
    try {
      const names = await DevTokenIndex.names()
      uiMessenger.send({
        type: 'dev-names-success',
        names: Object.fromEntries([...names].map(([id, own]) => [id, own.css])),
      })
    } catch (err) {
      HostErrorReporter.report(err)
    }
  }
}
