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
import { useTokenEditor } from '@/screens/design-tokens/hooks'
import type { IDesignTokenCollectionView, IDesignTokensView, IDesignTokenVariableView, ITokenDraft } from '@/types'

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
  const hook = renderHook(() => useTokenEditor(view, onDone))
  return { posted, onDone, ...hook }
}

describe('useTokenEditor', () => {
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
    act(() => result.current.update({ ...(result.current.draft as ITokenDraft), name: ' color/new ' }))
    act(() => result.current.save())
    expect(posted).toEqual([
      {
        type: 'save-token',
        requestId: 'token-write-1',
        draft: expect.objectContaining({ name: 'color/new', collectionId: 'c1' }),
      },
    ])
    expect(result.current.busy).toBe('saving')

    act(() => sendToUI({ type: 'token-write-done', requestId: 'other' }))
    expect(result.current.busy).toBe('saving')
    act(() => sendToUI({ type: 'token-write-done', requestId: 'token-write-1', variableId: 'v9' }))
    expect(result.current.draft).toBeNull()
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('keeps the editor open with the Figma error, and deletes after confirming', () => {
    const { result, posted, onDone } = setup()
    act(() => result.current.openEdit(brand))
    expect(result.current.canSave).toBe(false)
    act(() => result.current.update({ ...(result.current.draft as ITokenDraft), description: 'Primary' }))
    expect(result.current.canSave).toBe(true)
    act(() => result.current.save())
    act(() => sendToUI({ type: 'token-write-error', requestId: 'token-write-1', message: 'Nope' }))
    expect(result.current.failure).toBe('Nope')
    expect(result.current.draft).not.toBeNull()

    act(() => result.current.askDelete(true))
    expect(result.current.confirmingDelete).toBe(true)
    act(() => result.current.remove())
    expect(posted[posted.length - 1]).toEqual({
      type: 'delete-token',
      requestId: 'token-write-2',
      variableId: 'v1',
    })
    act(() => sendToUI({ type: 'token-write-done', requestId: 'token-write-2' }))
    expect(result.current.draft).toBeNull()
    expect(onDone).toHaveBeenCalledTimes(1)
  })
})

describe('useTokenEditor in a linked UISqueezy project', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sends the project id and asks to delete anyway when other tokens reference the token', () => {
    const posted = stubPluginBridge()
    const onDone = vi.fn()
    const { result } = renderHook(() => useTokenEditor(view, onDone, 'p1'))
    act(() => result.current.openEdit(brand))
    act(() => result.current.update({ ...(result.current.draft as ITokenDraft), name: 'color/primary' }))
    act(() => result.current.save())
    expect(posted[0]).toMatchObject({ type: 'save-token', projectId: 'p1' })
    act(() => sendToUI({ type: 'token-write-done', requestId: 'token-write-1', variableId: 'v1' }))

    act(() => result.current.openEdit(brand))
    act(() => result.current.askDelete(true))
    act(() => result.current.remove())
    expect(posted[1]).toEqual({ type: 'delete-token', requestId: 'token-write-2', variableId: 'v1', projectId: 'p1' })
    act(() =>
      sendToUI({
        type: 'token-write-error',
        requestId: 'token-write-2',
        message: 'Referenced',
        code: 'TOKEN_REFERENCED',
      }),
    )
    expect(result.current.referenced).toBe(true)
    expect(result.current.failure).toBeNull()
    act(() => result.current.remove(true))
    expect(posted[2]).toEqual({
      type: 'delete-token',
      requestId: 'token-write-3',
      variableId: 'v1',
      projectId: 'p1',
      detachReference: true,
    })
  })
})
