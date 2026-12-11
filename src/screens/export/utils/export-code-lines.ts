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
const HEX = /^#[\da-f]{3,8}$/i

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
        return [
          { text: decl[1] ?? '' },
          { text: decl[2] ?? '', kind: 'name' },
          { text: decl[3] ?? '' },
          ...(HEX.test(value) ? [{ text: value, kind: 'swatch' as const }] : []),
          { text: value, kind: 'value' },
          { text: decl[5] ?? '' },
        ]
      }
      return [{ text: line }]
    })
  }
}
