/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { TokenModelRoute } from '@/shared/sync/token-model.route'
import type { IPluginCapabilities } from '@/types'

const caps = (tokenModel?: IPluginCapabilities['tokenModel']) => ({ tokenModel }) as IPluginCapabilities

describe('TokenModelRoute', () => {
  it('syncs design tokens projects over v3 and everything else over v2', () => {
    expect(TokenModelRoute.syncVersion(caps('design-tokens'))).toBe(3)
    expect(TokenModelRoute.syncVersion(caps('legacy'))).toBe(2)
  })

  it('treats servers without tokenModel and unknown capabilities as legacy', () => {
    expect(TokenModelRoute.syncVersion(caps())).toBe(2)
    expect(TokenModelRoute.syncVersion(null)).toBe(2)
    expect(TokenModelRoute.usesDesignTokens(undefined)).toBe(false)
  })
})
