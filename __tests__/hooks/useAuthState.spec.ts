/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useAuthState } from '@/hooks/useAuthState'

describe('useAuthState', () => {
  it('starts empty and stores the sign-in message and notice', () => {
    const { result } = renderHook(() => useAuthState())
    expect(result.current.authMessage).toBeNull()
    expect(result.current.signInNotice).toBeNull()

    act(() => {
      result.current.setAuthMessage('Opening')
      result.current.setSignInNotice('Key removed')
    })

    expect(result.current.authMessage).toBe('Opening')
    expect(result.current.signInNotice).toBe('Key removed')
  })
})
