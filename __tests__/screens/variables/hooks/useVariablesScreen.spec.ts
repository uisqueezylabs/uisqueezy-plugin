/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { type IUseVariablesScreenOptions, useVariablesScreen } from '@/screens/variables/hooks/useVariablesScreen'
import type { ITokenResponse } from '@/types'
import type { ModuleCache } from '@/utils/tokens'
import { emptyTokenResponse } from '@/utils/tokens'

function setup(options: Partial<IUseVariablesScreenOptions> = {}) {
  const onLoadCollection = vi.fn()
  const hook = renderHook((props: IUseVariablesScreenOptions) => useVariablesScreen(props), {
    initialProps: { tokens: null, moduleCache: {}, onLoadCollection, ...options },
  })
  return { onLoadCollection, ...hook }
}

describe('useVariablesScreen', () => {
  it('starts on colors in list view with an empty search', () => {
    const { result } = setup()

    expect(result.current.activeCollection.key).toBe('colors')
    expect(result.current.colorViewMode).toBe('list')
    expect(result.current.query).toBe('')
    expect(result.current.visibleTokens.palette).toEqual([])
  })

  it('clears the search and loads the module when another collection is selected', () => {
    const { result, onLoadCollection } = setup()
    act(() => result.current.setQuery('primary'))

    act(() => result.current.selectCollection('spacing'))

    expect(result.current.activeCollection.key).toBe('spacing')
    expect(result.current.query).toBe('')
    expect(onLoadCollection).toHaveBeenCalledWith('spacing')
  })

  it('forces a reload of the active collection on refresh', () => {
    const { result, onLoadCollection } = setup()
    act(() => result.current.selectCollection('radii'))

    act(() => result.current.refresh())

    expect(onLoadCollection).toHaveBeenLastCalledWith('radii', { force: true })
  })

  it('exposes the cache entry of the active collection', () => {
    const moduleCache: ModuleCache = { colors: { status: 'loading' } }

    const { result } = setup({ moduleCache })

    expect(result.current.activeCache).toEqual({ status: 'loading' })
  })

  it('keeps the same collections while the tokens do not change', () => {
    const tokens: ITokenResponse = emptyTokenResponse('Acme')
    const { result, rerender, onLoadCollection } = setup({ tokens })
    const first = result.current.collections

    rerender({ tokens, moduleCache: {}, onLoadCollection })

    expect(result.current.collections).toBe(first)
  })

  it('switches the color view mode', () => {
    const { result } = setup()

    act(() => result.current.setColorViewMode('grid'))

    expect(result.current.colorViewMode).toBe('grid')
  })
})
