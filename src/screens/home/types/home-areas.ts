/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** One status line of a Home area card. */
export interface IHomeAreaStatus {
  label: string
  /** Green dot: the area is in use. */
  on: boolean
}

export interface IHomeArea {
  description: string
  statuses: IHomeAreaStatus[]
}

export interface IHomeAreas {
  tokens: IHomeArea
  figma: IHomeArea
  export: IHomeArea
}
