/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export interface IColorEntry {
  id?: string
  hex: string
  number: number
  hsl: { h: number; s: number; l: number }
  name?: string
}
