// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import { jwt } from '../../../test/fake-api'
import { describeApiError, jwtExpiresAt, parseErrorBody, readTokenPair, unwrapEnvelope } from './http'

describe('http helpers', () => {
  it('unwraps the success envelope', () => {
    expect(unwrapEnvelope({ statusCode: 200, success: true, message: 'OK', data: [1] })).toEqual([1])
    expect(unwrapEnvelope([1])).toEqual([1])
  })

  it('reads the refresh pair from data.data, and from a flat data as a fallback', () => {
    const pair = { accessToken: 'a', refreshToken: 'r' }
    expect(readTokenPair({ success: true, data: { data: { ...pair, idToken: 'i' } } })).toEqual(pair)
    expect(readTokenPair({ success: true, data: pair })).toEqual(pair)
    expect(readTokenPair({ success: true, data: { data: { accessToken: 'a' } } })).toBeNull()
    expect(readTokenPair(null)).toBeNull()
  })

  it('takes the message from data.message, not the root code', () => {
    const body = JSON.stringify({ statusCode: 403, success: false, message: 'FORBIDDEN', data: { code: 'FORBIDDEN', message: 'Yetki yok' } })
    expect(parseErrorBody(body)).toEqual({ code: 'FORBIDDEN', message: 'Yetki yok' })
  })

  it('understands framework errors and validation arrays', () => {
    expect(parseErrorBody(JSON.stringify({ statusCode: 400, message: ['a is empty', 'b is empty'], error: 'Bad Request' })))
      .toEqual({ code: undefined, message: 'a is empty, b is empty' })
    expect(parseErrorBody('<html>Bad gateway</html>')).toEqual({})
    expect(parseErrorBody('')).toEqual({})
  })

  it('falls back to a generic credit message when the server text has no numbers', () => {
    expect(describeApiError(402, { code: 'INSUFFICIENT_CREDITS' })).toMatch(/^Not enough credits for this action/)
  })

  it('reads the JWT expiry without atob', () => {
    expect(jwtExpiresAt(jwt({ exp: 1_800_000_000 }))).toBe(1_800_000_000_000)
    expect(jwtExpiresAt(jwt({ sub: 'x' }))).toBeNull()
    expect(jwtExpiresAt('not-a-jwt')).toBeNull()
    expect(jwtExpiresAt('a.%%%.c')).toBeNull()
  })
})
