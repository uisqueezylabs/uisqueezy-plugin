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

  it('ignores a trailing slash', () => {
    expect(RoutePaths.screenOf('/export/')).toBe('export')
  })

  it('falls back to Home for a path no screen owns', () => {
    expect(RoutePaths.screenOf('/nowhere')).toBe('home')
  })
})
