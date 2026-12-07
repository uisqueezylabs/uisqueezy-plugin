/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { ApiError, NetworkError, ReauthRequiredError, SESSION_ENDED_MESSAGE } from '@/api/errors'

describe('API errors', () => {
  it('ApiError.is matches the class and, when given, the code', () => {
    const error = new ApiError(402, 'No credits', 'INSUFFICIENT_CREDITS')
    expect(ApiError.is(error)).toBe(true)
    expect(ApiError.is(error, 'INSUFFICIENT_CREDITS')).toBe(true)
    expect(ApiError.is(error, 'RATE_LIMITED')).toBe(false)
    expect(ApiError.is(new Error('x'))).toBe(false)
  })

  it('ReauthRequiredError and NetworkError keep their default messages and guards', () => {
    expect(new ReauthRequiredError().message).toBe(SESSION_ENDED_MESSAGE)
    expect(ReauthRequiredError.is(new ReauthRequiredError())).toBe(true)
    expect(ReauthRequiredError.is(new ApiError(401, 'x'))).toBe(false)
    expect(NetworkError.is(new NetworkError(undefined, 'timeout'))).toBe(true)
    expect(new NetworkError(undefined, 'timeout').cause).toBe('timeout')
  })
})
