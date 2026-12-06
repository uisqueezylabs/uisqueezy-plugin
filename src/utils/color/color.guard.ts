/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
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
