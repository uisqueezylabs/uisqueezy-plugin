/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import type { IFigmaVariableCollectionSummary } from '@/types'
import { CollectionPicker } from '@/utils/collections/collection.picker'

const collection = (id: string) => ({ id, name: id }) as IFigmaVariableCollectionSummary

describe('CollectionPicker.pickSelected', () => {
  it('keeps the previous selection when it still exists', () => {
    expect(CollectionPicker.pickSelected([collection('a'), collection('b')], 'b')?.id).toBe('b')
  })

  it('falls back to the first collection', () => {
    expect(CollectionPicker.pickSelected([collection('a'), collection('b')], 'gone')?.id).toBe('a')
    expect(CollectionPicker.pickSelected([collection('a')], null)?.id).toBe('a')
  })

  it('returns undefined for an empty list', () => {
    expect(CollectionPicker.pickSelected([], 'a')).toBeUndefined()
  })
})
