/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ExportColorFormat, ExportSourceFormat } from '@/types'
import { ColorFormat } from './color.format'

const DECLARATION = /^(\s*)(--|\$|@)([^\s:;{]+)(\s*:\s*)(.+?)(\s*(?:!default)?\s*;\s*)$/
const LESS_MAP_PAIR = /^(\s+)()([A-Za-z][\w-]*)(\s*:\s*)(.+?)(\s*;\s*)$/
const QUOTED_COLOR = /(["'])(#[0-9a-fA-F]{3,8}|rgba?\([^"'()]*\)|oklch\([^"'()]*\))\1/g
const PREFIX = /^[a-z][a-z0-9-]{0,31}$/

const COLOR_SOURCES: ReadonlySet<ExportSourceFormat> = new Set(['css', 'scss', 'less', 'tailwind', 'ts', 'js', 'dts'])
const PREFIX_SOURCES: ReadonlySet<ExportSourceFormat> = new Set(['css', 'scss', 'less'])

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Output settings applied to a generated file: color format and variable name prefix. */
export class OutputOptions {
  static apply(
    format: ExportSourceFormat,
    content: string,
    options: { colorFormat?: ExportColorFormat | null; prefix?: string | null },
  ): string {
    let out = content
    const colorFormat = options.colorFormat
    if (colorFormat && COLOR_SOURCES.has(format)) {
      out =
        format === 'ts' || format === 'js' || format === 'dts'
          ? out.replace(QUOTED_COLOR, (whole, quote: string, color: string) => {
              const next = ColorFormat.convert(color, colorFormat)
              return next ? `${quote}${next}${quote}` : whole
            })
          : OutputOptions.convertDeclarations(out, colorFormat, format === 'less')
    }
    const prefix = (options.prefix ?? '').trim().replace(/-+$/, '')
    if (prefix && PREFIX.test(prefix) && PREFIX_SOURCES.has(format)) {
      out = OutputOptions.prefixNames(out, format === 'scss' ? '$' : format === 'less' ? '@' : '--', prefix)
    }
    return out
  }

  private static convertDeclarations(content: string, format: ExportColorFormat, less: boolean): string {
    return content
      .split('\n')
      .map((line) => {
        const match = DECLARATION.exec(line) ?? (less ? LESS_MAP_PAIR.exec(line) : null)
        if (!match) return line
        const next = ColorFormat.convert(match[5] ?? '', format)
        return next ? `${match[1]}${match[2]}${match[3]}${match[4]}${next}${match[6]}` : line
      })
      .join('\n')
  }

  private static prefixNames(content: string, sigil: '--' | '$' | '@', prefix: string): string {
    const names = new Set<string>()
    for (const line of content.split('\n')) {
      const match = DECLARATION.exec(line)
      if (match && match[2] === sigil) names.add(match[3] ?? '')
    }
    if (!names.size) return content
    const alternatives = [...names]
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join('|')
    const pattern = new RegExp(`${escapeRegExp(sigil)}(${alternatives})(?![A-Za-z0-9_\\-\\u0080-\\uffff])`, 'g')
    return content.replace(pattern, (_, name: string) => `${sigil}${prefix}-${name}`)
  }
}
