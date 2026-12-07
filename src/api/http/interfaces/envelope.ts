/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export interface ITokenPair {
  accessToken: string
  refreshToken: string
}

export interface IErrorEnvelope {
  code?: string
  message?: string
  /** 402 INSUFFICIENT_CREDITS: credits the action needs and the current balance (may be absent). */
  required?: number
  balance?: number
}
