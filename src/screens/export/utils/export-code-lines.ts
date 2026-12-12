/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export type CodePartKind = 'comment' | 'selector' | 'name' | 'value' | 'swatch'

export interface ICodePart {
  text: string
  kind?: CodePartKind
}

const COMMENT = /^\s*(\/\*.*\*\/|\/\/.*|\/\*.*|\*.*)$/
const DECL = /^(\s*)(--[\w-]+|\$[\w-]+|@[\w-]+|'[^']+'|"[^"]+")(\s*:\s*)(.+?)([;,]?)$/
const OPEN = /^(\s*)(:root[^{]*?|\[[^\]]+\][^{]*?|@media[^{]*?|\$[\w-]+|@[\w-]+|"[^"]+")(\s*:?\s*[{([])\s*$/
const COLOR =
  /^(#[\da-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([^()]*\)|color\((?:display-p3|srgb|srgb-linear|rec2020|a98-rgb|prophoto-rgb)[^()]*\))$/i

/** The CSS color of a declaration value, quotes and a trailing comma ignored; null when it is not a color. */
export function codeValueColor(value: string): string | null {
  const bare = value.trim().replace(/^(['"])(.*)\1$/, '$2')
  return COLOR.test(bare) ? bare : null
}

/** Colors lines the way the web app's code window does: comments, block openers, names and values. */
export class ExportCodeLines {
  static parse(code: string): ICodePart[][] {
    return code.split('\n').map((line): ICodePart[] => {
      if (COMMENT.test(line)) return [{ text: line, kind: 'comment' }]
      const open = line.match(OPEN)
      if (open) return [{ text: open[1] ?? '' }, { text: open[2] ?? '', kind: 'selector' }, { text: open[3] ?? '' }]
      const decl = line.match(DECL)
      if (decl) {
        const value = decl[4] ?? ''
        const color = codeValueColor(value)
        return [
          { text: decl[1] ?? '' },
          { text: decl[2] ?? '', kind: 'name' },
          { text: decl[3] ?? '' },
          ...(color ? [{ text: color, kind: 'swatch' as const }] : []),
          { text: value, kind: 'value' },
          { text: decl[5] ?? '' },
        ]
      }
      return [{ text: line }]
    })
  }
}
