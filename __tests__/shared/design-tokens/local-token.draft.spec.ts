/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { EN } from '@/i18n/i18n'
import { LocalTokenDraft } from '@/shared/design-tokens/local-token.draft'
import type { IDesignTokenCollectionView, IDesignTokensView, IDesignTokenVariableView } from '@/types'

const variable = (over: Partial<IDesignTokenVariableView>): IDesignTokenVariableView => ({
  tokenId: 'v1',
  collectionId: 'c1',
  name: 'color/brand',
  type: 'COLOR',
  description: '',
  scopes: [],
  tags: [],
  syncState: 'unchanged',
  values: {},
  ...over,
})

const brand = variable({
  values: { m1: { kind: 'color', text: '#FF0000', css: '#f00' }, m2: { kind: 'empty', text: '-' } },
})
const accent = variable({
  tokenId: 'v2',
  name: 'color/accent',
  values: {
    m1: { kind: 'alias', text: 'color/brand', aliasTokenId: 'v1' },
    m2: { kind: 'alias', text: 'x', aliasTokenId: 'gone', broken: true },
  },
})
const space = variable({
  tokenId: 'v3',
  name: 'space/4',
  type: 'FLOAT',
  values: { m1: { kind: 'number', text: '16' } },
})

const primitives: IDesignTokenCollectionView = {
  id: 'c1',
  name: 'Primitives',
  hiddenFromPublishing: false,
  linked: false,
  modes: [
    { id: 'm1', name: 'Light' },
    { id: 'm2', name: 'Dark' },
  ],
  variables: [brand, accent, space],
}
const other: IDesignTokenCollectionView = {
  id: 'c2',
  name: 'Semantic',
  hiddenFromPublishing: false,
  linked: false,
  modes: [{ id: 'n1', name: 'Default' }],
  variables: [variable({ tokenId: 'v4', collectionId: 'c2', name: 'bg', values: {} })],
}
const view = { collections: [primitives, other] } as unknown as IDesignTokensView

describe('LocalTokenDraft', () => {
  it('starts a new token with the type default in every mode', () => {
    expect(LocalTokenDraft.empty(primitives)).toEqual({
      collectionId: 'c1',
      name: '',
      type: 'COLOR',
      description: '',
      values: { m1: { kind: 'color', text: '#000000' }, m2: { kind: 'color', text: '#000000' } },
    })
  })

  it('reads a token from the view: own values, references, empty and broken values', () => {
    expect(LocalTokenDraft.fromView(brand, primitives).values).toEqual({
      m1: { kind: 'color', text: '#FF0000' },
      m2: { kind: 'color', text: '#000000' },
    })
    expect(LocalTokenDraft.fromView(accent, primitives).values).toEqual({
      m1: { kind: 'alias', variableId: 'v1' },
      m2: { kind: 'color', text: '#000000' },
    })
  })

  it('resets values when the type or the collection changes', () => {
    const draft = LocalTokenDraft.empty(primitives)
    expect(LocalTokenDraft.withType(draft, 'BOOLEAN').values.m1).toEqual({ kind: 'boolean', value: false })
    const moved = LocalTokenDraft.withCollection({ ...draft, values: { m1: { kind: 'color', text: '#123' } } }, other)
    expect(moved).toMatchObject({ collectionId: 'c2', values: { n1: { kind: 'color', text: '#123' } } })
  })

  it('offers tokens of the same type from every collection, never the token itself', () => {
    const options = LocalTokenDraft.aliasOptions(view, LocalTokenDraft.fromView(brand, primitives))
    expect(options.map((option) => option.variableId)).toEqual(['v2', 'v4'])
  })

  it('checks names like Figma and values by type', () => {
    const base = { ...LocalTokenDraft.empty(primitives), name: 'color/new' }
    expect(LocalTokenDraft.validate(base, view, EN)).toEqual({})
    expect(LocalTokenDraft.validate({ ...base, name: ' ' }, view, EN).name).toBe('Enter a name.')
    expect(LocalTokenDraft.validate({ ...base, name: 'color.new' }, view, EN).name).toContain('dots')
    expect(LocalTokenDraft.validate({ ...base, name: 'color//new' }, view, EN).name).toContain('Groups')
    expect(LocalTokenDraft.validate({ ...base, name: 'Color/Brand' }, view, EN).name).toContain('already')
    expect(LocalTokenDraft.validate({ ...base, name: 'bg' }, view, EN)).toEqual({})

    const values = LocalTokenDraft.validate(
      { ...base, values: { m1: { kind: 'color', text: 'red-ish' }, m2: { kind: 'alias', variableId: '' } } },
      view,
      EN,
    )
    expect(values).toEqual({
      'value:m1': 'Enter a color: hex, rgb() or oklch().',
      'value:m2': 'Choose a token to reference.',
    })

    const number = { ...LocalTokenDraft.fromView(space, primitives), name: 'space/4' }
    expect(LocalTokenDraft.validate(number, view, EN)).toEqual({})
    expect(
      LocalTokenDraft.validate({ ...number, values: { m1: { kind: 'number', text: '12px' } } }, view, EN)['value:m1'],
    ).toBe('Enter a number.')
    expect(
      LocalTokenDraft.validate({ ...number, values: { m1: { kind: 'alias', variableId: 'v3' } } }, view, EN)[
        'value:m1'
      ],
    ).toBe("A token can't reference itself.")
  })

  it('sees an edit as changed only when something other than whitespace changed', () => {
    const draft = LocalTokenDraft.fromView(brand, primitives)
    expect(LocalTokenDraft.changed({ ...draft, name: 'color/brand ' }, draft)).toBe(false)
    expect(LocalTokenDraft.changed({ ...draft, description: 'x' }, draft)).toBe(true)
    expect(LocalTokenDraft.changed(LocalTokenDraft.empty(primitives), LocalTokenDraft.empty(primitives))).toBe(true)
  })
})
