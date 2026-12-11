/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IExportFile, IExportResult } from '@/types'
import { ExportFormats } from './export-formats'

interface IBlock {
  head: string
  text: string
}

const blockHead = (chunk: string) =>
  chunk
    .slice(0, chunk.indexOf('{'))
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim()

function splitBlocks(text: string): IBlock[] {
  const blocks: IBlock[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth === 0) {
        const chunk = text.slice(start, i + 1).trim()
        if (chunk) blocks.push({ head: blockHead(chunk), text: chunk })
        start = i + 1
      }
    }
  }
  return blocks
}

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function modeFileName(head: string): string {
  const attr = head.match(/\[data-([\w-]+)="([^"]+)"\]/)
  if (attr && !head.includes(':not(')) return `${attr[1]}-${slug(attr[2] ?? '')}`
  const scheme = head.match(/prefers-color-scheme:\s*(\w+)/)
  if (scheme) return `system-${scheme[1]}`
  return slug(head) || 'block'
}

function cssVariableNames(css: string): string[] {
  const root = splitBlocks(css).find((block) => block.head.startsWith(':root'))?.text ?? css
  return [...root.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((match) => match[1] ?? '')
}

/** The file header UISqueezy writes on top of every export, reused on the per-mode files. */
function leadingComment(text: string): string {
  return text.match(/^\s*\/\*\*[\s\S]*?\*\//)?.[0].trim() ?? ''
}

function stripLeadingComment(text: string): string {
  return text.replace(/^\s*\/\*\*[\s\S]*?\*\/\s*/, '')
}

const prettyJson = (text: string) => {
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch {
    return text
  }
}

function countDtcgTokens(node: unknown): number {
  if (!node || typeof node !== 'object') return 0
  if ('$value' in (node as Record<string, unknown>)) return 1
  return Object.entries(node as Record<string, unknown>)
    .filter(([key]) => !key.startsWith('$'))
    .reduce((sum, [, child]) => sum + countDtcgTokens(child), 0)
}

function countModuleTokens(text: string): number {
  const body = text.match(/export (?:declare )?const cssVars[^{]*\{([\s\S]*?)\n\}/)?.[1] ?? ''
  return [...body.matchAll(/^\s*"[^"]+"\s*:/gm)].length
}

function countNativeTokens(text: string): number {
  const paths = text.matchAll(/^\s*(?:\/\/\/|\/\*\*|\*)\s*([A-Za-z][\w-]*(?:\.[\w-]+)+)\s*(?:\*\/)?$/gm)
  return new Set([...paths].map((match) => match[1])).size
}

/**
 * The files of an export, split and named like the web app's export page: CSS, SCSS and LESS get one
 * extra file per mode (with UISqueezy's file header), JavaScript its .d.ts, DTCG the resolver.
 */
export class ExportFiles {
  static build(result: IExportResult): IExportFile[] {
    const format = ExportFormats.of(result.format)
    const raw = result.content
    if (!raw.trim()) return []
    const header = leadingComment(raw)
    const withHeader = (body: string) => (header ? `${header}\n\n${body.trim()}\n` : `${body.trim()}\n`)
    const main = (content: string): IExportFile => ({
      key: 'main',
      name: format.file,
      content,
      role: 'main',
      language: format.language,
    })

    if (format.id === 'dtcg') {
      const files = [main(prettyJson(raw))]
      if (result.resolver) {
        files.push({
          key: 'resolver',
          name: 'tokens.resolver.json',
          content: prettyJson(result.resolver),
          role: 'mode',
          language: 'JSON',
        })
      }
      return files
    }
    if (format.id === 'scss' || format.id === 'less') {
      const pattern = format.id === 'scss' ? /^\$([\w-]+):\s*\(\n[\s\S]*?\n\);/gm : /^@([\w-]+):\s*\{\n[\s\S]*?\n\}/gm
      const maps = [...raw.matchAll(pattern)].map(
        (match): IExportFile => ({
          key: `mode-${match[1]}`,
          name: format.id === 'scss' ? `_${match[1]}.scss` : `${match[1]}.less`,
          content: withHeader(match[0]),
          role: 'mode',
          language: format.language,
        }),
      )
      return [main(raw), ...maps]
    }
    if (format.id === 'css') {
      const modes = splitBlocks(stripLeadingComment(raw))
        .filter((block) => !block.head.startsWith(':root'))
        .map(
          (block): IExportFile => ({
            key: `mode-${modeFileName(block.head)}`,
            name: `${modeFileName(block.head)}.css`,
            content: withHeader(block.text),
            role: 'mode',
            language: format.language,
          }),
        )
      return [main(raw), ...modes]
    }
    const files = [main(raw)]
    if (format.id === 'js' && result.typings) {
      files.push({
        key: 'dts',
        name: 'tokens.tokens.d.ts',
        content: result.typings,
        role: 'companion',
        language: 'TypeScript',
      })
    }
    return files
  }

  /** Every generated file of each format, one folder per format, ready for a zip. */
  static bundle(results: IExportResult[]): { path: string; content: string }[] {
    return results.flatMap((result) =>
      ExportFiles.build(result).map((file) => ({
        path: `${result.format}/${file.name}`,
        content: file.content,
      })),
    )
  }

  /** `<project>-tokens.zip`, safe for every file system. */
  static bundleName(projectName = ''): string {
    const base = slug(projectName)
    return `${base || 'uisqueezy'}-tokens.zip`
  }

  /** Tokens in the main file, counted the way the web app counts them. */
  static tokenCount(result: IExportResult): number {
    const raw = result.content
    if (!raw) return 0
    switch (result.format) {
      case 'dtcg':
        try {
          return countDtcgTokens(JSON.parse(raw))
        } catch {
          return 0
        }
      case 'scss':
        return [...raw.matchAll(/^\$[\w-]+\s*:(?!\s*\()/gm)].length
      case 'less':
        return [...raw.matchAll(/^@[\w-]+\s*:(?!\s*\{)/gm)].length
      case 'ts':
      case 'js':
        return countModuleTokens(raw)
      case 'swift':
      case 'kotlin':
        return countNativeTokens(raw)
      default:
        return cssVariableNames(raw).length
    }
  }
}
