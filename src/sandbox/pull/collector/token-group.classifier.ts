/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { FigmaCollectionTokenModule, ResolvedTokenGroup } from '../interfaces'
import { COLOR_FILL_SCOPES } from './collector.constants'

/**
 * Maps Figma collections and variables onto pull payload groups (palette, radii, …).
 */
export class TokenGroupClassifier {
  /**
   * Strips the UISqueezy-managed collection name prefix. Returns `null` when the collection
   * is not managed by this project, `''` for the project root collection, or the remainder.
   */
  static stripProjectCollectionPrefix(collectionName: string, projectId: string): string | null {
    const shortIdSuffix = `(${projectId.slice(0, 8)})`

    const legacyPrefix = `UISqueezy/${projectId}/`
    if (collectionName.startsWith(legacyPrefix)) {
      return collectionName.slice(legacyPrefix.length)
    }

    if (collectionName.startsWith('UISqueezy - ') && collectionName.endsWith(shortIdSuffix)) {
      return ''
    }

    const shortIdMarker = `(${projectId.slice(0, 8)}) - `
    const markerIndex = collectionName.indexOf(shortIdMarker)
    if (collectionName.startsWith('UISqueezy - ') && markerIndex !== -1) {
      return collectionName.slice(markerIndex + shortIdMarker.length)
    }

    const dottedShortIdMarker = `(${projectId.slice(0, 8)}) · `
    const dottedMarkerIndex = collectionName.indexOf(dottedShortIdMarker)
    if (collectionName.startsWith('UISqueezy · ') && dottedMarkerIndex !== -1) {
      return collectionName.slice(dottedMarkerIndex + dottedShortIdMarker.length)
    }

    return null
  }

  static collectionToGroup(collectionName: string, projectId: string): string {
    const scopedName = TokenGroupClassifier.stripProjectCollectionPrefix(collectionName, projectId)
    if (!scopedName) return 'unknown'

    const lower = scopedName.toLowerCase()
    if (lower === 'primary') return 'palette'
    if (lower === 'success') return 'successColor'
    if (lower === 'warning') return 'warnColor'
    if (lower === 'info') return 'infoColor'
    if (lower === 'error') return 'errorColor'
    if (lower === 'typography') return 'typography'
    if (lower === 'border radius') return 'radii'
    if (lower === 'spacing') return 'spacing'
    if (lower === 'shadow') return 'shadow'
    if (lower === 'size') return 'size'
    if (lower === 'breakpoint') return 'breakpoint'
    if (lower === 'z-indices') return 'zIndices'
    return `colorGroup:${lower}`
  }

  /**
   * Routes a user collection variable by its Figma scopes before its name. GAP is checked before
   * WIDTH_HEIGHT because spacing tokens often carry both. `hiddenFromPublishing` is not filtered:
   * it only affects library publishing, not Plugin API access.
   */
  static classifyVariableByScope(variable: Variable, collectionName: string): ResolvedTokenGroup | null {
    if (variable.remote) return null
    if (variable.resolvedType === 'BOOLEAN') return null
    const scopes = variable.scopes

    if (scopes.includes('CORNER_RADIUS')) return 'radii'
    if (scopes.includes('GAP')) return 'spacing'
    if (scopes.includes('WIDTH_HEIGHT')) return 'size'
    if (scopes.includes('FONT_FAMILY')) return 'typography'
    if (scopes.includes('FONT_SIZE')) return 'typography'
    if (scopes.includes('FONT_WEIGHT')) return 'typography'
    if (scopes.includes('FONT_STYLE')) return 'typography'
    if (scopes.includes('LINE_HEIGHT')) return 'typography'
    if (scopes.includes('LETTER_SPACING')) return 'typography'
    if (scopes.includes('PARAGRAPH_SPACING')) return 'typography'
    if (scopes.includes('PARAGRAPH_INDENT')) return 'typography'
    if (scopes.some((s) => COLOR_FILL_SCOPES.includes(s as VariableScope))) {
      return TokenGroupClassifier.detectColorGroup(variable.name, collectionName)
    }
    if (scopes.includes('EFFECT_FLOAT')) return 'shadow'

    if (scopes.includes('ALL_SCOPES') || scopes.length === 0) {
      if (variable.resolvedType === 'COLOR') {
        return TokenGroupClassifier.detectColorGroup(variable.name, collectionName)
      }
      return TokenGroupClassifier.classifyByName(variable.name, collectionName, variable.resolvedType)
    }

    return null
  }

  static tokenGroupToCollectionModule(group: string): FigmaCollectionTokenModule | null {
    if (
      group === 'palette' ||
      group === 'successColor' ||
      group === 'warnColor' ||
      group === 'infoColor' ||
      group === 'errorColor' ||
      group.startsWith('colorGroup:')
    ) {
      return 'color'
    }

    if (group === 'typography') return 'typography'
    if (group === 'radii') return 'radii'
    if (group === 'spacing') return 'spacing'
    if (group === 'shadow') return 'shadow'
    if (group === 'size') return 'size'
    if (group === 'breakpoint') return 'breakpoint'
    if (group === 'zIndices') return 'zIndex'
    return null
  }

  private static classifyByName(
    variableName: string,
    collectionName: string,
    resolvedType: VariableResolvedDataType,
  ): ResolvedTokenGroup | null {
    const lower = `${collectionName} ${variableName}`.toLowerCase()

    if (resolvedType === 'FLOAT') {
      if (/spacing|margin|padding|\bgap\b|space/.test(lower)) return 'spacing'
      if (/radius|radii|rounded|corner/.test(lower)) return 'radii'
      if (/breakpoint|screen|viewport|responsive/.test(lower)) return 'breakpoint'
      if (/\bsize\b|dimension|\bwidth\b|\bheight\b/.test(lower)) return 'size'
      if (/z.?index|zindex|\blayer\b|depth/.test(lower)) return 'zIndices'
      if (/font.?size|text.?size/.test(lower)) return 'typography'
      if (/line.?height/.test(lower)) return 'typography'
      if (/letter.?spacing/.test(lower)) return 'typography'
    }

    if (resolvedType === 'STRING') {
      if (/shadow|elevation/.test(lower)) return 'shadow'
      if (/font.?family|typeface/.test(lower)) return 'typography'
      if (/font|typo|typography|\btext\b|\btype\b/.test(lower)) return 'typography'
    }

    return null
  }

  private static detectColorGroup(variableName: string, collectionName: string): ResolvedTokenGroup {
    const lower = `${collectionName} ${variableName}`.toLowerCase()
    const pathParts = variableName.toLowerCase().split('/').filter(Boolean)
    const coreIndex = pathParts[0] === 'color' && pathParts[1] === 'core' ? 2 : -1
    const family = coreIndex === -1 ? null : pathParts[coreIndex]

    if (family) {
      if (family === 'primary') return 'palette'
      if (family === 'success') return 'successColor'
      if (family === 'warning' || family === 'warn') return 'warnColor'
      if (family === 'info') return 'infoColor'
      if (family === 'error') return 'errorColor'
      return `colorGroup:${family}`
    }

    if (/success|positive/.test(lower)) return 'successColor'
    if (/warn|warning/.test(lower)) return 'warnColor'
    if (/error|danger|destructive/.test(lower)) return 'errorColor'
    if (/\binfo\b|information/.test(lower)) return 'infoColor'
    return 'palette'
  }
}
