/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { ExportCodeLines } from '@/screens/export/utils/export-code-lines'

describe('ExportCodeLines', () => {
  it('colors comments, selectors, names, values and color swatches', () => {
    const [comment, open, decl] = ExportCodeLines.parse('/* note */\n:root {\n  --color-primary: #ff0000;')
    expect(comment).toEqual([{ text: '/* note */', kind: 'comment' }])
    expect(open?.find((part) => part.kind === 'selector')?.text).toBe(':root')
    expect(decl?.find((part) => part.kind === 'name')?.text).toBe('--color-primary')
    expect(decl?.filter((part) => part.kind === 'swatch' || part.kind === 'value').map((part) => part.text)).toEqual([
      '#ff0000',
      '#ff0000',
    ])
  })
})
