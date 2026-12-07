/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { jwt } from '@tests/helpers/fake-api'
import { describe, expect, it } from 'vitest'
import { Jwt } from '@/api/http/jwt'

describe('Jwt', () => {
  it('reads the expiry without atob', () => {
    expect(Jwt.expiresAt(jwt({ exp: 1_800_000_000 }))).toBe(1_800_000_000_000)
    expect(Jwt.expiresAt(jwt({ sub: 'x' }))).toBeNull()
    expect(Jwt.expiresAt('not-a-jwt')).toBeNull()
    expect(Jwt.expiresAt('a.%%%.c')).toBeNull()
  })
})
