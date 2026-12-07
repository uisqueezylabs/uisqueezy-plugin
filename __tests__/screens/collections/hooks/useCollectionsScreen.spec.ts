/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { collectionDetail, collectionToken } from '@tests/helpers/collections'
import { describe, expect, it, vi } from 'vitest'
import {
  type IUseCollectionsScreenOptions,
  useCollectionsScreen,
} from '@/screens/collections/hooks/useCollectionsScreen'

const detail = collectionDetail([
  collectionToken({ id: '1', module: 'spacing', name: 'space/sm' }),
  collectionToken({ id: '2', module: 'color', name: 'brand/primary' }),
  collectionToken({ id: '3', module: 'color', name: 'brand/secondary' }),
])

function setup(options: Partial<IUseCollectionsScreenOptions> = {}) {
  const onSelectCollection = vi.fn()
  const hook = renderHook((props: IUseCollectionsScreenOptions) => useCollectionsScreen(props), {
    initialProps: { detail, onSelectCollection, ...options },
  })
  return { onSelectCollection, ...hook }
}

describe('useCollectionsScreen', () => {
  it('shows every token of the detail with no filter', () => {
    const { result } = setup()

    expect(result.current.selectedModule).toBe('all')
    expect(result.current.query).toBe('')
    expect(result.current.filteredTokens).toHaveLength(3)
    expect(result.current.modules).toEqual(['color', 'spacing'])
    expect(result.current.moduleCounts.get('color')).toBe(2)
  })

  it('has no tokens or modules without a detail', () => {
    const { result } = setup({ detail: null })

    expect(result.current.filteredTokens).toEqual([])
    expect(result.current.modules).toEqual([])
  })

  it('filters by the selected module and the query', () => {
    const { result } = setup()

    act(() => result.current.setSelectedModule('color'))
    expect(result.current.filteredTokens.map((token) => token.id)).toEqual(['2', '3'])

    act(() => result.current.setQuery('secondary'))
    expect(result.current.filteredTokens.map((token) => token.id)).toEqual(['3'])
  })

  it('resets the module and query when a collection is selected', () => {
    const { result, onSelectCollection } = setup()

    act(() => {
      result.current.setSelectedModule('spacing')
      result.current.setQuery('sm')
    })
    act(() => result.current.selectCollection('collection-2'))

    expect(onSelectCollection).toHaveBeenCalledWith('collection-2')
    expect(result.current.selectedModule).toBe('all')
    expect(result.current.query).toBe('')
    expect(result.current.filteredTokens).toHaveLength(3)
  })
})
