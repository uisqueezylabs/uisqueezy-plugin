/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { DesignTokensTree } from '@/screens/design-tokens/utils/design-tokens-tree'

const names = ['color/blue/500', 'color/blue/900', 'color/white', 'color/primary/50', 'spacing']
const rows = (collapsed: string[] = []) =>
  DesignTokensTree.rows(
    names,
    (name) => name.split('/'),
    (name) => name,
    new Set(collapsed),
  ).map((row) => `${'  '.repeat(row.depth)}${row.kind === 'group' ? `${row.label} (${row.count})` : row.label}`)

describe('DesignTokensTree', () => {
  it('groups names by "/" in the order their first token appears', () => {
    expect(rows()).toEqual([
      'color (4)',
      '  blue (2)',
      '    500',
      '    900',
      '  white',
      '  primary (1)',
      '    50',
      'spacing',
    ])
  })

  it('hides everything under a collapsed group and keeps its count', () => {
    expect(rows(['color/blue'])).toEqual(['color (4)', '  blue (2)', '  white', '  primary (1)', '    50', 'spacing'])
    expect(rows(['color'])).toEqual(['color (4)', 'spacing'])
  })

  it('marks open state and keeps group keys as full paths', () => {
    const tree = DesignTokensTree.rows(
      names,
      (name) => name.split('/'),
      (name) => name,
      new Set(['color/primary']),
    )
    expect(
      tree.filter((row) => row.kind === 'group').map((row) => [row.key, row.kind === 'group' && row.open]),
    ).toEqual([
      ['color', true],
      ['color/blue', true],
      ['color/primary', false],
    ])
  })
})
