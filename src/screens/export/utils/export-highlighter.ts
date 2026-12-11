/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ExportLanguage } from '@/types'

export type HighlightKind = 'plain' | 'comment' | 'string' | 'key' | 'variable' | 'number' | 'color' | 'keyword'

export interface IHighlightSegment {
  text: string
  kind: HighlightKind
  /** Offset in the line. */
  start: number
}

const KEYWORDS: Record<ExportLanguage, string[]> = {
  css: ['@theme', '@media', '@layer', 'inline', 'initial'],
  scss: ['@theme', '@media', '@use', '@mixin', '@include', '!default'],
  ts: ['export', 'const', 'type', 'interface', 'as', 'import', 'from', 'declare', 'readonly'],
  js: ['export', 'const', 'import', 'from'],
  json: ['true', 'false', 'null'],
  swift: ['import', 'public', 'static', 'let', 'var', 'enum', 'struct', 'extension', 'func', 'return'],
  kotlin: ['package', 'import', 'object', 'val', 'var', 'fun', 'internal'],
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const patternCache = new Map<ExportLanguage, RegExp>()

function patternFor(language: ExportLanguage): RegExp {
  const cached = patternCache.get(language)
  if (cached) return cached
  const keywords = KEYWORDS[language].map(escapeRegExp).join('|')
  const parts = [
    '(?<comment>\\/\\*.*?(?:\\*\\/|$)|\\/\\/.*$|^\\s*\\*.*$)',
    language === 'json' ? '(?<key>"(?:[^"\\\\]|\\\\.)*"(?=\\s*:))' : '(?<key>(?!)x)',
    '(?<string>"(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\')',
    '(?<variable>--[\\w-]+|\\$[\\w-]+)',
    '(?<color>#[0-9a-fA-F]{8}\\b|#[0-9a-fA-F]{6}\\b|#[0-9a-fA-F]{3,4}\\b|0x[0-9a-fA-F]{6,8}\\b)',
    '(?<number>-?\\b\\d+(?:\\.\\d+)?(?:px|rem|em|%|ms|s|dp|sp|f|deg)?\\b)',
    `(?<keyword>(?<![\\w@-])(?:${keywords})(?![\\w-]))`,
  ]
  const pattern = new RegExp(parts.join('|'), 'g')
  patternCache.set(language, pattern)
  return pattern
}

/** Splits one line of an exported file into colored segments for the preview. */
export class ExportHighlighter {
  static line(text: string, language: ExportLanguage): IHighlightSegment[] {
    const segments: IHighlightSegment[] = []
    const pattern = patternFor(language)
    pattern.lastIndex = 0
    let cursor = 0
    for (const match of text.matchAll(pattern)) {
      const index = match.index ?? 0
      if (!match[0]) continue
      if (index > cursor) segments.push({ text: text.slice(cursor, index), kind: 'plain', start: cursor })
      const groups = match.groups ?? {}
      const kind = (Object.keys(groups) as HighlightKind[]).find((name) => groups[name] !== undefined) ?? 'plain'
      segments.push({ text: match[0], kind, start: index })
      cursor = index + match[0].length
    }
    if (cursor < text.length) segments.push({ text: text.slice(cursor), kind: 'plain', start: cursor })
    return segments
  }
}
