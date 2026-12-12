/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IDevNames } from '@/shared/dev-mode'
import { LocalExporter } from '@/shared/export/local'
import { LocalFileReader } from '../host/services/local-file.reader'

/**
 * CSS and SCSS names of the open file's variables, as the exports write them. Read once and kept for
 * a few seconds: Dev Mode asks on every selection change and the code panel on every layer.
 */
export class DevTokenIndex {
  static readonly KEEP_MS = 5000

  private static cached: { at: number; names: Promise<Map<string, IDevNames>> } | null = null

  static names(options: { progress?: boolean } = {}): Promise<Map<string, IDevNames>> {
    const now = Date.now()
    if (DevTokenIndex.cached && now - DevTokenIndex.cached.at < DevTokenIndex.KEEP_MS) {
      return DevTokenIndex.cached.names
    }
    const names = LocalFileReader.read(options).then((payload) =>
      new LocalExporter(payload, { name: figma.root.name }).names(),
    )
    DevTokenIndex.cached = { at: now, names }
    names.catch(() => {
      DevTokenIndex.cached = null
    })
    return names
  }
}
