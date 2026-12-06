/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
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
