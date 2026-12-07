/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export class Jwt {
  private static readonly BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

  /**
   * `exp` of a JWT in milliseconds, or null when it cannot be read. Used only to refresh a little
   * early; the server stays the authority (a 401 still triggers a refresh).
   * No atob: the Figma main thread does not guarantee it.
   */
  static expiresAt(token: string): number | null {
    const payload = token.split('.')[1]
    if (!payload) return null
    try {
      const parsed = JSON.parse(Jwt.decodeBase64Url(payload)) as { exp?: unknown }
      return typeof parsed.exp === 'number' ? parsed.exp * 1000 : null
    } catch {
      return null
    }
  }

  private static decodeBase64Url(input: string): string {
    const clean = input.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')
    let bits = 0
    let buffer = 0
    let output = ''
    for (const char of clean) {
      const index = Jwt.BASE64_ALPHABET.indexOf(char)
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
}
