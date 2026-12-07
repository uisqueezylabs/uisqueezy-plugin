/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ITokenPair } from '@/api/http/interfaces/envelope'

/**
 * The UISqueezy API envelope:
 *   success → { statusCode, success: true,  message, data }
 *   error   → { statusCode, success: false, message: <code>, data: { code, message } }
 */
export class ResponseEnvelope {
  static unwrap<T>(body: unknown): T {
    if (body && typeof body === 'object' && 'data' in body) {
      return (body as { data: T }).data
    }
    return body as T
  }

  /** `POST /auth/refresh` nests the tokens one level deeper: `data.data.{accessToken, refreshToken}`. */
  static readTokenPair(body: unknown): ITokenPair | null {
    const outer = ResponseEnvelope.unwrap<unknown>(body)
    const inner = outer && typeof outer === 'object' && 'data' in outer ? (outer as { data: unknown }).data : outer
    if (!inner || typeof inner !== 'object') return null

    const { accessToken, refreshToken } = inner as Partial<ITokenPair>
    if (typeof accessToken !== 'string' || !accessToken) return null
    if (typeof refreshToken !== 'string' || !refreshToken) return null
    return { accessToken, refreshToken }
  }
}
