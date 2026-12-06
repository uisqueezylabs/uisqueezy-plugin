// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import type { IFigmaVariableCollectionSummary } from '@/app/types'
import { pickSelectedCollection } from '@/app/utils/figma-collections'

const collection = (id: string) => ({ id, name: id }) as IFigmaVariableCollectionSummary

describe('pickSelectedCollection', () => {
  it('keeps the previous selection when it still exists', () => {
    expect(pickSelectedCollection([collection('a'), collection('b')], 'b')?.id).toBe('b')
  })

  it('falls back to the first collection', () => {
    expect(pickSelectedCollection([collection('a'), collection('b')], 'gone')?.id).toBe('a')
    expect(pickSelectedCollection([collection('a')], null)?.id).toBe('a')
  })

  it('returns undefined for an empty list', () => {
    expect(pickSelectedCollection([], 'a')).toBeUndefined()
  })
})
