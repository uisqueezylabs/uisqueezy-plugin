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
import { useDesignTokens } from '@/hooks/useDesignTokens'
import type { IConfig, IDesignTokensView } from '@/types'

const migrated = () => signedInConfig({ capabilities: { ...capabilities('p1'), tokenModel: 'design-tokens' } })

const view = (projectId = 'p1'): IDesignTokensView => ({
  projectId,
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

  it('loads only for projects on the design tokens model', () => {
    const legacy = setup(signedInConfig())
    act(() => legacy.result.current.load())
    expect(legacy.posted).toEqual([])
    expect(legacy.result.current.enabled).toBe(false)

    const { result, posted } = setup(migrated())
    act(() => result.current.load())
    expect(posted).toEqual([{ type: 'fetch-design-tokens', projectId: 'p1' }])
    expect(result.current.status).toBe('loading')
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
