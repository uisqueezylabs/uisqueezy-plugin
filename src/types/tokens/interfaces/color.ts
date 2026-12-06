/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

export interface IColorEntry {
  hex: string
  number: number
  hsl: { h: number; s: number; l: number }
  name?: string
}
