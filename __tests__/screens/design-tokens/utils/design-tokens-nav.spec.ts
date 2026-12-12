/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import manifestFixture from '@contract/__fixtures__/push-manifest-v3.json'
import type { IFigmaPushManifestV3 } from '@contract/v3'
import { clone } from '@tests/helpers/contract-validators'
import { describe, expect, it } from 'vitest'
import { DesignTokensNav } from '@/screens/design-tokens/utils/design-tokens-nav'
import { DesignTokensViewMapper } from '@/shared'

const view = DesignTokensViewMapper.fromManifest(clone(manifestFixture) as unknown as IFigmaPushManifestV3)

const labels = (items: ReturnType<typeof DesignTokensNav.items>): unknown[] =>
  items.map((item) => (item.children ? [item.label, item.count, labels(item.children)] : [item.label, item.count]))

describe('DesignTokensNav', () => {
  it('lists the All tokens pages in the client order with counts from presetsOf', () => {
    const items = DesignTokensNav.items(view, 'all')
    expect(labels(items)).toEqual([
      ['Colors', 2],
      ['Typography', 1],
      ['Shadows', 0],
      ['Blurs', 1],
      [
        'Dimensions',
        1,
        [
          ['Space', 1],
          ['Size', 0],
          ['Border radius', 0],
          ['Border width', 0],
          ['Opacity', 0],
          ['Font size', 0],
          ['Font weight', 0],
          ['Line height', 0],
          ['Letter spacing', 0],
          ['Paragraph spacing', 0],
          ['Z-index', 0],
          ['Breakpoint', 0],
          ['Generic dimension', 0],
        ],
      ],
      [
        'Strings',
        0,
        [
          ['Font family', 0],
          ['Font style', 0],
          ['Product copy', 0],
          ['Other strings', 0],
        ],
      ],
      ['Options', 0],
    ])
    expect(DesignTokensNav.selectable(items).map((item) => item.key)).toContain('preset:space')
    expect(DesignTokensNav.selectable(items).some((item) => item.key === 'group:dimensions')).toBe(false)
    expect(DesignTokensNav.items(null, 'all')).toEqual([])
  })

  it('uses tags like the client: z-index and breakpoint pages', () => {
    const tagged = clone(manifestFixture) as unknown as IFigmaPushManifestV3
    const gutter = tagged.variables.find((variable) => variable.name === 'space/gutter')
    if (!gutter) throw new Error('fixture')
    tagged.variables.push(
      { ...gutter, tokenId: 'z1', name: 'z/modal', scopes: [], tags: ['z-index'] },
      { ...gutter, tokenId: 'b1', name: 'breakpoint/md', scopes: ['WIDTH_HEIGHT'], tags: ['breakpoint'] },
      { ...gutter, tokenId: 'g1', name: 'misc/any', scopes: ['ALL_SCOPES'] },
    )
    const tagView = DesignTokensViewMapper.fromManifest(tagged)
    const names = (preset: Parameters<typeof DesignTokensNav.presetVariables>[1]) =>
      DesignTokensNav.presetVariables(tagView, preset).map((variable) => variable.name)
    expect(names('zIndex')).toEqual(['z/modal'])
    expect(names('breakpoint')).toEqual(['breakpoint/md'])
    expect(names('size')).toEqual(['breakpoint/md'])
    expect(names('genericDimension')).toEqual(['misc/any'])
  })

  it('lists collections on the Collections tab', () => {
    expect(
      DesignTokensNav.items(view, 'collections').map((item) => [item.label, item.count, item.hint ?? null]),
    ).toEqual([
      ['Theme', 2, '2 modes'],
      ['UISqueezy/Spacing', 1, 'Not in this file yet'],
    ])
  })

  it('searches variables by name or value and styles by name or summary', () => {
    const theme = view.collections[0]?.variables ?? []
    expect(DesignTokensNav.variables(theme, 'link').map((item) => item.name)).toEqual(['color/link'])
    expect(DesignTokensNav.variables(theme, '#6366f1').map((item) => item.name)).toEqual(['color/brand/500'])
    expect(DesignTokensNav.styles(view.textStyles, 'semi bold')).toHaveLength(1)
    expect(DesignTokensNav.styles(view.textStyles, 'nothing')).toHaveLength(0)
  })
})
