/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { signedInConfig, stubPluginBridge } from '@tests/helpers/fake-plugin-ui'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useFigmaCollections } from '@/hooks/useFigmaCollections'
import type { IConfig, IFigmaVariableCollectionDetail, IFigmaVariableCollectionSummary } from '@/types'

const summary = (id: string) => ({ id, name: id }) as IFigmaVariableCollectionSummary
const detail = (id: string) => ({ id }) as unknown as IFigmaVariableCollectionDetail

function setup(config: IConfig = signedInConfig()) {
  const posted = stubPluginBridge()
  const hook = renderHook(() => useFigmaCollections(config))
  return { posted, ...hook }
}

describe('useFigmaCollections', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('requests collections for the active project', () => {
    const { result, posted } = setup()

    act(() => result.current.request())

    expect(posted).toEqual([{ type: 'fetch-collections', projectId: 'p1' }])
    expect(result.current.isLoading).toBe(true)
  })

  it('does not request without a session', () => {
    const { result, posted } = setup(signedInConfig({ session: null }))

    act(() => result.current.request())

    expect(posted).toEqual([])
    expect(result.current.isLoading).toBe(false)
  })

  it('selects the first collection and requests its detail', () => {
    const { result, posted } = setup()

    act(() =>
      result.current.applyCollections({
        type: 'collections-success',
        projectId: 'p1',
        collections: [summary('a'), summary('b')],
      }),
    )

    expect(result.current.selectedId).toBe('a')
    expect(posted).toEqual([{ type: 'fetch-collection-detail', projectId: 'p1', collectionId: 'a' }])
  })

  it('keeps the selection across a refresh', () => {
    const { result } = setup()

    act(() => result.current.select('b'))
    act(() =>
      result.current.applyCollections({
        type: 'collections-success',
        projectId: 'p1',
        collections: [summary('a'), summary('b')],
      }),
    )

    expect(result.current.selectedId).toBe('b')
  })

  it('accepts a detail reply sent before React re-rendered the new selection', () => {
    const { result } = setup()

    act(() => {
      result.current.select('b')
      result.current.applyDetail({
        type: 'collection-detail-success',
        projectId: 'p1',
        collectionId: 'b',
        collection: detail('b'),
      })
    })

    expect(result.current.detail).toEqual(detail('b'))
    expect(result.current.isLoading).toBe(false)
  })

  it('ignores details and errors for a collection that is no longer selected', () => {
    const { result } = setup()

    act(() => result.current.select('b'))
    act(() =>
      result.current.applyDetail({
        type: 'collection-detail-success',
        projectId: 'p1',
        collectionId: 'a',
        collection: detail('a'),
      }),
    )
    act(() =>
      result.current.applyError({ type: 'collections-error', projectId: 'p1', collectionId: 'a', message: 'Boom' }),
    )

    expect(result.current.detail).toBeNull()
    expect(result.current.error).toBeNull()

    act(() => result.current.applyError({ type: 'collections-error', projectId: 'p1', message: 'List failed' }))
    expect(result.current.error).toBe('List failed')
  })

  it('clears everything on reset', () => {
    const { result } = setup()

    act(() =>
      result.current.applyCollections({ type: 'collections-success', projectId: 'p1', collections: [summary('a')] }),
    )
    act(() => result.current.reset())

    expect(result.current.collections).toEqual([])
    expect(result.current.selectedId).toBeNull()
    expect(result.current.isLoading).toBe(false)
  })
})
