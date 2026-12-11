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
import { DesignTokensViewMapper } from '@/shared'

const manifest = () => clone(manifestFixture) as unknown as IFigmaPushManifestV3

describe('DesignTokensViewMapper.fromManifest', () => {
  const view = DesignTokensViewMapper.fromManifest(manifest())

  it('lists collections with their modes and variables', () => {
    expect(view.collections.map((item) => [item.name, item.linked, item.modes.length])).toEqual([
      ['Theme', true, 2],
      ['UISqueezy/Spacing', false, 1],
    ])
    expect(view.collections[0]?.variables.map((item) => item.name)).toEqual(['color/brand/500', 'color/link'])
    expect(view.variableCount).toBe(3)
    expect(view.styleCount).toBe(2)
    expect(view.deletedInUISqueezy).toBe(2)
    expect(view.unsupported.length).toBe(manifest().unsupported.length)
  })

  it('shows colors as hex, aliases by target name and numbers with the UISqueezy value', () => {
    const [brand, link] = view.collections[0]?.variables ?? []
    expect(brand?.values['m-light']).toEqual({ kind: 'color', text: '#6366F1', css: 'rgba(99, 102, 241, 1)' })
    expect(brand?.syncState).toBe('changed')
    expect(link?.values['m-dark']).toMatchObject({ kind: 'alias', text: 'color/brand/500' })
    expect(link?.values['m-dark']).toHaveProperty('css')
    const gutter = view.collections[1]?.variables[0]
    expect(gutter?.values['m-value']).toEqual({ kind: 'number', text: '24' })
    expect(gutter?.originalValue).toBe('1.5rem')
  })

  it('summarizes text and effect styles with a CSS preview', () => {
    expect(view.textStyles[0]).toMatchObject({
      name: 'Heading/H1',
      summary: 'Inter Semi Bold · 32 / 120%',
      preview: { fontWeight: '600' },
    })
    const effect = view.effectStyles[0]
    expect(effect?.preview.boxShadow).toBe('0px 4px 6px -1px rgba(0, 0, 0, 0.1)')
    expect(effect?.summary).toBe('Drop shadow 0 4 6 -1 · noise')
  })

  it('keeps the alpha in the hex text', () => {
    expect(DesignTokensViewMapper.hex({ r: 0, g: 0, b: 0, a: 0.5 })).toBe('#000000 50%')
  })
})
