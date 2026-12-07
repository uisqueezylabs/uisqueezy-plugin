/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Hex color string checks. */
export class ColorGuard {
  private static readonly HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i

  /** True for `#rgb`, `#rrggbb` and `#rrggbbaa` values. */
  static isHex(value: unknown): boolean {
    return ColorGuard.HEX.test(String(value ?? ''))
  }
}
