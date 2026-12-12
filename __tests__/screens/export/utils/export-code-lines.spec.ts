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

  it('shows a swatch for every CSS color notation, quoted values too', () => {
    const swatch = (line: string) => ExportCodeLines.parse(line)[0]?.find((part) => part.kind === 'swatch')?.text
    expect(swatch('$june-color-alpha-violet-700: oklch(30.9% 0.1455 292.16);')).toBe('oklch(30.9% 0.1455 292.16)')
    expect(swatch('  --a: rgb(59 130 246 / 50%);')).toBe('rgb(59 130 246 / 50%)')
    expect(swatch('  --a: rgba(0, 0, 0, 0.4);')).toBe('rgba(0, 0, 0, 0.4)')
    expect(swatch('  --a: hsl(217 91% 60%);')).toBe('hsl(217 91% 60%)')
    expect(swatch('  --a: color(display-p3 0.2 0.5 0.9);')).toBe('color(display-p3 0.2 0.5 0.9)')
    expect(swatch('@primary: #3b82f6;')).toBe('#3b82f6')
    expect(swatch("  'color-primary': '#3b82f6',")).toBe('#3b82f6')
    expect(swatch('  --space-4: 16px;')).toBeUndefined()
    expect(swatch('  --a: var(--b);')).toBeUndefined()
  })
})
