/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ExportFormats } from '@/shared'
import type { ExportFormatId } from '@/types'

/** Formats picked for the zip download, kept in the Figma file so every collaborator gets the same set. */
export class ExportBundleStore {
  static readonly KEY = 'uisqueezy.exportBundle'

  static read(): ExportFormatId[] | null {
    if (typeof figma === 'undefined') return null
    try {
      const raw = JSON.parse(figma.root.getPluginData(ExportBundleStore.KEY) || 'null') as unknown
      if (!Array.isArray(raw)) return null
      const known = new Set(ExportFormats.all.map((format) => format.id))
      const formats = raw.filter((id): id is ExportFormatId => known.has(id as ExportFormatId))
      return formats.length ? formats : null
    } catch {
      return null
    }
  }

  static write(formats: ExportFormatId[]): void {
    if (typeof figma === 'undefined') return
    figma.root.setPluginData(ExportBundleStore.KEY, JSON.stringify(formats))
  }
}
