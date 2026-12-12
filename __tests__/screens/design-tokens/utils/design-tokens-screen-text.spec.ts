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
import { DesignTokensScreenText } from '@/screens/design-tokens/utils/design-tokens-screen-text'
import { DesignTokensViewMapper } from '@/shared'

const manifest = () => clone(manifestFixture) as unknown as IFigmaPushManifestV3
const view = DesignTokensViewMapper.fromManifest(manifest())
const item = (key: string) =>
  DesignTokensNav.selectable(DesignTokensNav.allItems(view)).find((entry) => entry.key === key)

describe('DesignTokensScreenText.empty', () => {
  it('names the empty page, tokens or styles', () => {
    const size = item('preset:size')
    expect(DesignTokensScreenText.empty(size ?? null, false, size?.section ?? null)?.title).toBe(
      'No tokens in Size yet',
    )
    const shadows = item('styles:shadows')
    expect(DesignTokensScreenText.empty(shadows ?? null, false, shadows?.section ?? null)?.title).toBe(
      'No shadow styles yet',
    )
  })

  it('is null for a page with tokens or during a search', () => {
    const colors = item('preset:colors')
    expect(DesignTokensScreenText.empty(colors ?? null, false, colors?.section ?? null)).toBeNull()
    const size = item('preset:size')
    expect(DesignTokensScreenText.empty(size ?? null, true, size?.section ?? null)).toBeNull()
  })

  it('covers an empty project and a project without collections', () => {
    const empty = DesignTokensViewMapper.fromManifest({
      ...manifest(),
      collections: [],
      variables: [],
      textStyles: [],
      effectStyles: [],
    })
    const colors = DesignTokensNav.selectable(DesignTokensNav.allItems(empty))[0] ?? null
    expect(DesignTokensScreenText.empty(colors, false, colors?.section ?? null)?.title).toBe('No tokens in Colors yet')
    expect(DesignTokensScreenText.empty(null, false, null)?.title).toBe('No collections yet')
    expect(DesignTokensNav.items(empty, 'collections')).toEqual([])
  })
})
