/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { capabilities, signedInConfig, stubPluginBridge } from '@tests/helpers/fake-plugin-ui'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { designTokenSourceOf, useDesignTokens } from '@/hooks/useDesignTokens'
import { FIGMA_FILE_SOURCE_ID } from '@/shared'
import type { IConfig, IDesignTokensView } from '@/types'
import { EMPTY_CONFIG } from '@/utils'

const migrated = () => signedInConfig({ capabilities: { ...capabilities('p1'), tokenModel: 'design-tokens' } })

const view = (projectId = 'p1'): IDesignTokensView => ({
  projectId,
  source: projectId === FIGMA_FILE_SOURCE_ID ? 'figma' : 'uisqueezy',
  generatedAt: '2026-12-11T00:00:00.000Z',
  collections: [],
  textStyles: [],
  effectStyles: [],
  unsupported: [],
  deletedInUISqueezy: 0,
  variableCount: 3,
  styleCount: 2,
})

function setup(config: IConfig) {
  const posted = stubPluginBridge()
  const hook = renderHook(() => useDesignTokens(config))
  return { posted, ...hook }
}

describe('useDesignTokens', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('reads UISqueezy for projects on the design tokens model, nothing for linked legacy projects', () => {
    const legacy = setup(signedInConfig())
    act(() => legacy.result.current.load())
    expect(legacy.posted).toEqual([])
    expect(legacy.result.current.enabled).toBe(false)
    expect(legacy.result.current.source).toBeNull()

    const { result, posted } = setup(migrated())
    act(() => result.current.load())
    expect(posted).toEqual([{ type: 'fetch-design-tokens', projectId: 'p1', source: 'uisqueezy' }])
    expect(result.current.status).toBe('loading')
  })

  it('asks for the linked project when init links one while the open file is being read', () => {
    const posted = stubPluginBridge()
    const { result, rerender } = renderHook(({ config }) => useDesignTokens(config), {
      initialProps: { config: EMPTY_CONFIG },
    })
    expect(posted).toEqual([{ type: 'fetch-design-tokens', projectId: FIGMA_FILE_SOURCE_ID, source: 'figma' }])

    rerender({ config: migrated() })
    expect(posted.slice(-1)).toEqual([{ type: 'fetch-design-tokens', projectId: 'p1', source: 'uisqueezy' }])
    expect(result.current.status).toBe('loading')
    act(() => result.current.load())
    expect(posted).toHaveLength(2)

    act(() => result.current.applySuccess(view('p1')))
    expect(result.current.status).toBe('success')
  })

  it('reads the open Figma file right away when signed out or not linked', () => {
    expect(designTokenSourceOf(EMPTY_CONFIG)).toBe('figma')
    expect(designTokenSourceOf({ ...signedInConfig(), projectId: '' })).toBe('figma')

    const { result, posted } = setup(EMPTY_CONFIG)
    expect(result.current.source).toBe('figma')
    expect(result.current.key).toBe(FIGMA_FILE_SOURCE_ID)
    expect(posted).toEqual([{ type: 'fetch-design-tokens', projectId: FIGMA_FILE_SOURCE_ID, source: 'figma' }])
    expect(result.current.status).toBe('loading')

    act(() => result.current.applySuccess(view(FIGMA_FILE_SOURCE_ID)))
    act(() => result.current.load({ force: true, quiet: true }))
    expect(posted).toHaveLength(2)
    expect(result.current.status).toBe('success')

    act(() => result.current.renewFileIdentity())
    expect(posted).toHaveLength(2)
  })

  it('keeps a loaded view until invalidated or forced', () => {
    const { result, posted } = setup(migrated())
    act(() => result.current.load())
    act(() => result.current.applySuccess(view()))
    act(() => result.current.load())
    expect(posted).toHaveLength(1)
    expect(result.current.count).toBe(5)

    act(() => result.current.invalidate())
    expect(result.current.status).toBe('idle')
    act(() => result.current.load())
    expect(posted).toHaveLength(2)
  })

  it('renews the file identity and reloads afterwards', () => {
    const { result, posted } = setup(migrated())
    act(() => result.current.load())
    act(() => result.current.applySuccess(view()))
    act(() => result.current.renewFileIdentity())
    expect(posted[posted.length - 1]).toEqual({ type: 'renew-file-identity', projectId: 'p1' })
    expect(result.current.status).toBe('idle')
  })
})
