/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { ResponseEnvelope } from '@/api/http/response.envelope'

describe('ResponseEnvelope', () => {
  it('unwraps the success envelope', () => {
    expect(ResponseEnvelope.unwrap({ statusCode: 200, success: true, message: 'OK', data: [1] })).toEqual([1])
    expect(ResponseEnvelope.unwrap([1])).toEqual([1])
  })

  it('reads the refresh pair from data.data, and from a flat data as a fallback', () => {
    const pair = { accessToken: 'a', refreshToken: 'r' }
    expect(ResponseEnvelope.readTokenPair({ success: true, data: { data: { ...pair, idToken: 'i' } } })).toEqual(pair)
    expect(ResponseEnvelope.readTokenPair({ success: true, data: pair })).toEqual(pair)
    expect(ResponseEnvelope.readTokenPair({ success: true, data: { data: { accessToken: 'a' } } })).toBeNull()
    expect(ResponseEnvelope.readTokenPair(null)).toBeNull()
  })
})
