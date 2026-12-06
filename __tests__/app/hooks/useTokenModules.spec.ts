// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { IConfig } from '@/app/types'
import { useTokenModules } from '@/app/hooks/useTokenModules'
import { TOKEN_MODULES, emptyTokenResponse } from '@/app/utils/tokens'
import { capabilities, signedInConfig, stubPluginBridge } from '@tests/helpers/fake-plugin-ui'

const color = { hex: '#fff', number: 50, hsl: { h: 0, s: 0, l: 100 } }

function setup(config: IConfig = signedInConfig()) {
  const posted = stubPluginBridge()
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
  const hook = renderHook(() => useTokenModules(config))
  return { posted, ...hook }
}

describe('useTokenModules', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('requests a module and marks it loading', () => {
    const { result, posted } = setup()

    act(() => result.current.loadModule('colors'))

    expect(posted).toEqual([{ type: 'fetch-module', projectId: 'p1', module: 'colors' }])
    expect(result.current.moduleCache.colors?.status).toBe('loading')
  })

  it('does not request a module that is already loading or fresh unless forced', () => {
    const { result, posted } = setup()

    act(() => result.current.loadModule('colors'))
    act(() => result.current.loadModule('colors'))
    act(() => result.current.applyModuleSuccess('colors', { palette: [color] }))
    act(() => result.current.loadModule('colors'))
    expect(posted).toHaveLength(1)

    act(() => result.current.loadModule('colors', { force: true }))
    expect(posted).toHaveLength(2)
  })

  it('does nothing without a session', () => {
    const { result, posted } = setup(signedInConfig({ session: null }))

    act(() => result.current.loadModule('colors'))

    expect(posted).toEqual([])
    expect(result.current.moduleCache).toEqual({})
  })

  it('reports a permission error when tokens cannot be read', () => {
    const denied = { allowed: false, reason: 'permission_denied' as const }
    const { result, posted } = setup(signedInConfig({ capabilities: capabilities('p1', { readTokens: denied }) }))

    act(() => result.current.loadModule('colors'))

    expect(posted).toEqual([])
    expect(result.current.moduleCache.colors).toEqual({
      status: 'error',
      error: 'You do not have permission to perform this action.',
    })
  })

  it('merges fetched modules and counts the tokens', () => {
    const { result } = setup()

    act(() => result.current.applyModuleSuccess('colors', { projectName: 'Acme', palette: [color, color] }))
    act(() => result.current.applyModuleSuccess('radii', { radii: [{ name: 'sm', value: '2' }] }))

    expect(result.current.tokens?.projectName).toBe('Acme')
    expect(result.current.tokenCount).toBe(3)
  })

  it('keeps the previous entry fields on a module error', () => {
    const { result } = setup()

    act(() => result.current.applyModuleSuccess('colors', { palette: [color] }))
    act(() => result.current.applyModuleError('colors', 'Boom'))

    expect(result.current.moduleCache.colors).toMatchObject({ status: 'error', error: 'Boom' })
    expect(result.current.moduleCache.colors?.fetchedAt).toBeTypeOf('number')
  })

  it('marks every module fresh after a full sync and clears everything on reset', () => {
    const { result } = setup()

    act(() => result.current.applySyncedTokens(emptyTokenResponse('Acme')))
    expect(Object.keys(result.current.moduleCache)).toEqual(TOKEN_MODULES)

    act(() => result.current.reset())
    expect(result.current.tokens).toBeNull()
    expect(result.current.moduleCache).toEqual({})
  })
})
