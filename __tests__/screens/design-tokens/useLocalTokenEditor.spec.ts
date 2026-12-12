/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { sendToUI, stubPluginBridge } from '@tests/helpers/fake-plugin-ui'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useLocalTokenEditor } from '@/screens/design-tokens/hooks'
import type { IDesignTokenCollectionView, IDesignTokensView, IDesignTokenVariableView, ILocalTokenDraft } from '@/types'

const brand: IDesignTokenVariableView = {
  tokenId: 'v1',
  collectionId: 'c1',
  name: 'color/brand',
  type: 'COLOR',
  description: '',
  scopes: [],
  tags: [],
  syncState: 'unchanged',
  values: { m1: { kind: 'color', text: '#FF0000', css: '#f00' } },
}
const collection: IDesignTokenCollectionView = {
  id: 'c1',
  name: 'Primitives',
  hiddenFromPublishing: false,
  linked: false,
  modes: [{ id: 'm1', name: 'Default' }],
  variables: [brand],
}
const view = { collections: [collection] } as unknown as IDesignTokensView

function setup() {
  const posted = stubPluginBridge()
  const onDone = vi.fn()
  const hook = renderHook(() => useLocalTokenEditor(view, onDone))
  return { posted, onDone, ...hook }
}

describe('useLocalTokenEditor', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows field errors only after a save attempt and posts nothing for an invalid draft', () => {
    const { result, posted } = setup()
    act(() => result.current.openNew(collection))
    expect(result.current.isNew).toBe(true)
    expect(result.current.errors).toEqual({})
    act(() => result.current.save())
    expect(result.current.errors.name).toBe('Enter a name.')
    expect(posted).toEqual([])
  })

  it('saves a new token, then closes and reloads when Figma answers', () => {
    const { result, posted, onDone } = setup()
    act(() => result.current.openNew(collection))
    act(() => result.current.update({ ...(result.current.draft as ILocalTokenDraft), name: ' color/new ' }))
    act(() => result.current.save())
    expect(posted).toEqual([
      {
        type: 'save-local-token',
        requestId: 'local-token-1',
        draft: expect.objectContaining({ name: 'color/new', collectionId: 'c1' }),
      },
    ])
    expect(result.current.busy).toBe('saving')

    act(() => sendToUI({ type: 'local-token-done', requestId: 'other' }))
    expect(result.current.busy).toBe('saving')
    act(() => sendToUI({ type: 'local-token-done', requestId: 'local-token-1', variableId: 'v9' }))
    expect(result.current.draft).toBeNull()
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('keeps the editor open with the Figma error, and deletes after confirming', () => {
    const { result, posted, onDone } = setup()
    act(() => result.current.openEdit(brand))
    expect(result.current.canSave).toBe(false)
    act(() => result.current.update({ ...(result.current.draft as ILocalTokenDraft), description: 'Primary' }))
    expect(result.current.canSave).toBe(true)
    act(() => result.current.save())
    act(() => sendToUI({ type: 'local-token-error', requestId: 'local-token-1', message: 'Nope' }))
    expect(result.current.failure).toBe('Nope')
    expect(result.current.draft).not.toBeNull()

    act(() => result.current.askDelete(true))
    expect(result.current.confirmingDelete).toBe(true)
    act(() => result.current.remove())
    expect(posted[posted.length - 1]).toEqual({
      type: 'delete-local-token',
      requestId: 'local-token-2',
      variableId: 'v1',
    })
    act(() => sendToUI({ type: 'local-token-done', requestId: 'local-token-2' }))
    expect(result.current.draft).toBeNull()
    expect(onDone).toHaveBeenCalledTimes(1)
  })
})
