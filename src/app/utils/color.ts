// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i

/** True for `#rgb`, `#rrggbb` and `#rrggbbaa` values. */
export function isHexColor(value: unknown): boolean {
  return HEX_COLOR.test(String(value ?? ''))
}
