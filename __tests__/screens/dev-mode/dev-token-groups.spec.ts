/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { devTokenGroups } from '@/screens/dev-mode/utils/dev-token-groups'
import type { IDesignTokensView, IDesignTokenVariableView } from '@/types'

const variable = (
  tokenId: string,
  name: string,
  values: IDesignTokenVariableView['values'],
): IDesignTokenVariableView => ({
  tokenId,
  collectionId: 'c1',
  name,
  type: 'COLOR',
  description: '',
  scopes: [],
  tags: [],
  syncState: 'unchanged',
  values,
})

const view: IDesignTokensView = {
  projectId: '__figma_file__',
  source: 'figma',
  generatedAt: '2026-12-12T00:00:00.000Z',
  collections: [
    {
      id: 'c1',
      name: 'Primitives',
      hiddenFromPublishing: false,
      linked: false,
      modes: [{ id: 'm1', name: 'Light' }],
      variables: [
        variable('v1', 'color/blue/500', { m1: { kind: 'color', text: '#3b82f6', css: '#3b82f6' } }),
        variable('v2', 'color/primary', {
          m1: { kind: 'alias', text: 'color/blue/500', css: '#3b82f6', aliasTokenId: 'v1' },
        }),
      ],
    },
    { id: 'c2', name: 'Empty', hiddenFromPublishing: false, linked: false, modes: [], variables: [] },
  ],
  textStyles: [],
  effectStyles: [],
  unsupported: [],
  deletedInUISqueezy: 0,
  variableCount: 2,
  styleCount: 0,
}

describe('devTokenGroups', () => {
  it('lists tokens by collection with the first mode value, swatch and CSS name', () => {
    expect(devTokenGroups(view, { v1: '--color-blue-500', v2: '--color-primary' }, '')).toEqual([
      {
        id: 'c1',
        name: 'Primitives',
        rows: [
          {
            id: 'v1',
            name: 'color/blue/500',
            type: 'COLOR',
            value: '#3b82f6',
            swatch: '#3b82f6',
            cssName: '--color-blue-500',
          },
          {
            id: 'v2',
            name: 'color/primary',
            type: 'COLOR',
            value: 'color/blue/500',
            swatch: '#3b82f6',
            cssName: '--color-primary',
          },
        ],
      },
    ])
  })

  it('filters by name or CSS name and drops empty collections', () => {
    expect(devTokenGroups(view, { v2: '--brand' }, 'BRAND')[0]?.rows.map((row) => row.id)).toEqual(['v2'])
    expect(devTokenGroups(view, {}, 'nothing')).toEqual([])
    expect(devTokenGroups(null, {}, '')).toEqual([])
  })
})
