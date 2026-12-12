/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { NEW_TOKEN_REF, ProjectTokenBatch } from '@/shared/design-tokens/project-token.batch'

describe('ProjectTokenBatch', () => {
  it('creates a token with every value in one operation', () => {
    expect(
      ProjectTokenBatch.save({
        collectionId: 'c1',
        name: ' color/new ',
        type: 'COLOR',
        description: '',
        values: { m1: { kind: 'color', text: '#ff0000' }, m2: { kind: 'alias', variableId: 'v1' } },
      }),
    ).toEqual({
      operations: [
        {
          op: 'create',
          ref: NEW_TOKEN_REF,
          data: {
            collectionId: 'c1',
            name: 'color/new',
            resolvedType: 'COLOR',
            description: '',
            valuesByMode: {
              m1: { kind: 'literal', value: { r: 1, g: 0, b: 0, a: 1 } },
              m2: { kind: 'alias', variableId: 'v1' },
            },
          },
        },
      ],
    })
  })

  it('creates a token from a page with its scopes, tags and unit', () => {
    const batch = ProjectTokenBatch.save({
      collectionId: 'c1',
      name: 'font/size/md',
      type: 'FLOAT',
      description: '',
      values: { m1: { kind: 'number', text: '16' } },
      preset: 'fontSize',
      scopes: ['FONT_SIZE'],
    })
    expect(batch.operations[0]).toMatchObject({ op: 'create', data: { scopes: ['FONT_SIZE'], unitHint: 'px' } })
  })

  it('updates name and description, then sets each mode value', () => {
    const batch = ProjectTokenBatch.save({
      variableId: 'v2',
      collectionId: 'c1',
      name: 'space/4',
      type: 'FLOAT',
      description: ' Gap ',
      values: { m1: { kind: 'number', text: '16' } },
    })
    expect(batch.operations).toEqual([
      { op: 'update', id: 'v2', data: { name: 'space/4', description: 'Gap' } },
      { op: 'setValue', id: 'v2', modeId: 'm1', value: { kind: 'literal', value: 16 } },
    ])
    expect(ProjectTokenBatch.value({ kind: 'boolean', value: true })).toEqual({ kind: 'literal', value: true })
    expect(ProjectTokenBatch.value({ kind: 'string', text: 'Inter' })).toEqual({ kind: 'literal', value: 'Inter' })
  })
})
