/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { RoutePaths } from '@/routes/route-paths'
import type { Screen } from '@/types'

describe('RoutePaths', () => {
  const screens: Screen[] = ['home', 'variables', 'collections', 'export', 'settings', 'inspect']

  it('gives every screen its own path and reads the screen back', () => {
    const paths = screens.map((screen) => RoutePaths.of(screen))
    expect(new Set(paths).size).toBe(screens.length)
    for (const screen of screens) expect(RoutePaths.screenOf(RoutePaths.of(screen))).toBe(screen)
  })

  it('maps Dev Mode tabs to their own paths and back', () => {
    expect(RoutePaths.of('variables', 'dev')).toBe(RoutePaths.DEV_TOKENS)
    expect(RoutePaths.of('export', 'dev')).toBe(RoutePaths.DEV_INSPECT)
    expect(RoutePaths.screenOf(RoutePaths.DEV_TOKENS)).toBe('variables')
    expect(RoutePaths.screenOf(RoutePaths.DEV_SETTINGS)).toBe('settings')
    expect(RoutePaths.screenOf(RoutePaths.DEV)).toBe('inspect')
    expect(RoutePaths.isDev(RoutePaths.DEV_INSPECT)).toBe(true)
    expect(RoutePaths.isDev('/developer')).toBe(false)
  })

  it('ignores a trailing slash', () => {
    expect(RoutePaths.screenOf('/export/')).toBe('export')
  })

  it('keeps pages under a screen on that screen', () => {
    expect(RoutePaths.screenOf(RoutePaths.EXPORT_RESULT)).toBe('export')
    expect(RoutePaths.screenOf(RoutePaths.tokenFocus({ collectionId: 'c1', name: 'brand' }))).toBe('collections')
  })

  it('writes a token focus into the search string and reads it back', () => {
    const focus = { collectionId: 'VariableCollectionId:1:2', name: 'color/brand & co' }
    const path = RoutePaths.tokenFocus(focus)
    expect(RoutePaths.focusOf(path.slice(path.indexOf('?')))).toEqual(focus)
    expect(RoutePaths.focusOf('?collection=c1')).toBeNull()
    expect(RoutePaths.focusOf('')).toBeNull()
  })

  it('falls back to Home for a path no screen owns', () => {
    expect(RoutePaths.screenOf('/nowhere')).toBe('home')
  })
})
