/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPullVariableItem } from '@contract'
import type { IColorEntry, IPullPayload } from '../interfaces'

/**
 * Deduplicates and sorts pull payload arrays after collection.
 */
export class PullPayloadNormalizer {
  static normalize(payload: IPullPayload): void {
    payload.palette = PullPayloadNormalizer.dedupColors(payload.palette)
    payload.successColor = PullPayloadNormalizer.dedupColors(payload.successColor)
    payload.warnColor = PullPayloadNormalizer.dedupColors(payload.warnColor)
    payload.infoColor = PullPayloadNormalizer.dedupColors(payload.infoColor)
    payload.errorColor = PullPayloadNormalizer.dedupColors(payload.errorColor)
    for (const groupName of Object.keys(payload.colorGroups)) {
      payload.colorGroups[groupName] = PullPayloadNormalizer.dedupColors(payload.colorGroups[groupName])
    }

    payload.radii = PullPayloadNormalizer.dedupByName(payload.radii)
    payload.spacing = PullPayloadNormalizer.dedupByName(payload.spacing)
    payload.shadow = PullPayloadNormalizer.dedupByName(payload.shadow)
    payload.size = PullPayloadNormalizer.dedupByName(payload.size)
    payload.breakpoint = PullPayloadNormalizer.dedupByName(payload.breakpoint)
    payload.zIndices = PullPayloadNormalizer.dedupByName(payload.zIndices)

    if (payload.typography) {
      payload.typography.base = PullPayloadNormalizer.dedupByName(payload.typography.base)
      payload.typography.fontSizeHeading = PullPayloadNormalizer.dedupByName(payload.typography.fontSizeHeading)
      payload.typography.fontSizeBody = PullPayloadNormalizer.dedupByName(payload.typography.fontSizeBody)
      payload.typography.letterSpacing = PullPayloadNormalizer.dedupByName(payload.typography.letterSpacing)
      payload.typography.lineHeight = PullPayloadNormalizer.dedupByName(payload.typography.lineHeight)
      payload.typography.fontWeight = PullPayloadNormalizer.dedupByName(payload.typography.fontWeight)
      payload.typography.fontFamilyList = PullPayloadNormalizer.dedupByName(payload.typography.fontFamilyList)
      payload.typography.paragraphSpacing = PullPayloadNormalizer.dedupByName(payload.typography.paragraphSpacing)
    }

    const colorKeys = ['palette', 'successColor', 'warnColor', 'infoColor', 'errorColor'] as const
    for (const key of colorKeys) {
      payload[key].sort((a, b) => a.number - b.number)
    }
    for (const groupName of Object.keys(payload.colorGroups)) {
      payload.colorGroups[groupName].sort((a, b) => a.number - b.number)
    }
  }

  private static dedupByName(items: IPullVariableItem[]): IPullVariableItem[] {
    const seen = new Set<string>()
    return items.filter((item) => {
      if (seen.has(item.name)) return false
      seen.add(item.name)
      return true
    })
  }

  private static dedupColors(items: IColorEntry[]): IColorEntry[] {
    const seen = new Set<string>()
    return items.filter((item) => {
      const key = item.number === 0 && item.name ? `name:${item.name}` : `number:${item.number}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }
}
