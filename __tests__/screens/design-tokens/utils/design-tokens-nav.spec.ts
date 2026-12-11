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

describe('DesignTokensNav', () => {
  it('lists collections, then text and effect styles', () => {
    expect(DesignTokensNav.items(view).map((item) => [item.label, item.count, item.hint ?? null])).toEqual([
      ['Theme', 2, '2 modes'],
      ['UISqueezy/Spacing', 1, 'Not in this file yet'],
      ['Text styles', 1, null],
      ['Effect styles', 1, null],
    ])
    expect(DesignTokensNav.items(null)).toEqual([])
  })

  it('searches variables by name or value and styles by name or summary', () => {
    const theme = view.collections[0]?.variables ?? []
    expect(DesignTokensNav.variables(theme, 'link').map((item) => item.name)).toEqual(['color/link'])
    expect(DesignTokensNav.variables(theme, '#6366f1').map((item) => item.name)).toEqual(['color/brand/500'])
    expect(DesignTokensNav.styles(view.textStyles, 'semi bold')).toHaveLength(1)
    expect(DesignTokensNav.styles(view.textStyles, 'nothing')).toHaveLength(0)
  })
})
