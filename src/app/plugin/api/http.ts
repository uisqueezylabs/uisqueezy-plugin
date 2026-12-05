// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * Response helpers for the UISqueezy API envelope:
 *   success → { statusCode, success: true,  message, data }
 *   error   → { statusCode, success: false, message: <code>, data: { code, message } }
 * The root `message` of an error is only the code; the text to show is `data.message`.
 */

import { ApiError } from './errors'

export function unwrapEnvelope<T>(body: unknown): T {
  if (body && typeof body === 'object' && 'data' in body) {
    return (body as { data: T }).data
  }
  return body as T
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

/** `POST /auth/refresh` nests the tokens one level deeper: `data.data.{accessToken, refreshToken}`. */
export function readTokenPair(body: unknown): TokenPair | null {
  const outer = unwrapEnvelope<unknown>(body)
  const inner = outer && typeof outer === 'object' && 'data' in outer
    ? (outer as { data: unknown }).data
    : outer
  if (!inner || typeof inner !== 'object') return null

  const { accessToken, refreshToken } = inner as Partial<TokenPair>
  if (typeof accessToken !== 'string' || !accessToken) return null
  if (typeof refreshToken !== 'string' || !refreshToken) return null
  return { accessToken, refreshToken }
}

interface ErrorEnvelope {
  code?: string
  message?: string
  /** 402 INSUFFICIENT_CREDITS: credits the action needs and the current balance (may be absent). */
  required?: number
  balance?: number
}

const pickNumber = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

function pickText(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (Array.isArray(value)) {
    const parts = value.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
    return parts.length ? parts.join(', ') : undefined
  }
  return undefined
}

export function parseErrorBody(text: string): ErrorEnvelope {
  if (!text) return {}
  try {
    const parsed = JSON.parse(text) as Record<string, unknown>
    const data = parsed?.data
    if (data && typeof data === 'object') {
      const envelope = data as Record<string, unknown>
      const result: ErrorEnvelope = {
        code: pickText(envelope.code),
        message: pickText(envelope.message) ?? pickText(parsed.error),
      }
      const required = pickNumber(envelope.required)
      const balance = pickNumber(envelope.balance)
      if (required !== undefined) result.required = required
      if (balance !== undefined) result.balance = balance
      return result
    }
    // Not our envelope (framework error, proxy): fall back to the usual fields.
    return {
      code: pickText(parsed?.code),
      message: pickText(data) ?? pickText(parsed?.message) ?? pickText(parsed?.error),
    }
  } catch {
    return text.length <= 200 && !text.trim().startsWith('<') ? { message: text.trim() } : {}
  }
}

function creditMessage({ required, balance }: ErrorEnvelope): string {
  // data.required / data.balance; a plan-limit 402 may come without them.
  if (required !== undefined && balance !== undefined) {
    return `Not enough credits: this action needs ${required}, you have ${balance}. ` +
      'Wait for your credits to reset or upgrade your plan in UISqueezy.'
  }
  return 'Not enough credits for this action. Wait for your credits to reset or upgrade your plan in UISqueezy.'
}

/** Turns status + envelope into the message the plugin shows. */
export function describeApiError(status: number, envelope: ErrorEnvelope): string {
  const { code, message } = envelope

  if (status === 402 || code === 'INSUFFICIENT_CREDITS') return creditMessage(envelope)
  if (status === 429 || code === 'RATE_LIMITED') return 'Too many requests. Wait a moment and try again.'
  if (status === 413) {
    return 'This Figma file sends more data than UISqueezy accepts at once (1 MB). ' +
      'Try again with fewer variables or collections.'
  }
  if (code === 'INVALID_ID') return 'This project could not be found. Select the project again in Settings.'
  if (status === 403) return message || 'You do not have permission to do this in this project.'
  if (status === 404) return message || 'Not found. The project may have been deleted.'
  if (status >= 500) return 'UISqueezy is having trouble right now. Try again in a minute.'
  return message || `Request failed (HTTP ${status}).`
}

export async function toApiError(res: Response): Promise<ApiError> {
  const text = await res.text().catch(() => '')
  const envelope = parseErrorBody(text)
  return new ApiError(res.status, describeApiError(res.status, envelope), envelope.code, envelope.message)
}

function decodeBase64Url(input: string): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  const clean = input.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')
  let bits = 0
  let buffer = 0
  let output = ''
  for (const char of clean) {
    const index = alphabet.indexOf(char)
    if (index === -1) throw new Error('Invalid base64')
    buffer = (buffer << 6) | index
    bits += 6
    if (bits >= 8) {
      bits -= 8
      output += String.fromCharCode((buffer >> bits) & 0xff)
    }
  }
  return output
}

/**
 * `exp` of a JWT in milliseconds, or null when it cannot be read. Used only to refresh a little
 * early; the server stays the authority (a 401 still triggers a refresh).
 * No atob: the Figma main thread does not guarantee it.
 */
export function jwtExpiresAt(token: string): number | null {
  const payload = token.split('.')[1]
  if (!payload) return null
  try {
    const parsed = JSON.parse(decodeBase64Url(payload)) as { exp?: unknown }
    return typeof parsed.exp === 'number' ? parsed.exp * 1000 : null
  } catch {
    return null
  }
}
