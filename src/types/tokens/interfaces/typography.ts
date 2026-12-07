/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IVariableItem } from './variable'

export interface ITypographyTokens {
  fontFamilyBody: string
  fontFamilyHeading: string
  base: IVariableItem[]
  fontSizeHeading: IVariableItem[]
  fontSizeBody: IVariableItem[]
  letterSpacing: IVariableItem[]
  lineHeight: IVariableItem[]
  fontWeight?: IVariableItem[]
  fontFamilyList?: IVariableItem[]
  paragraphSpacing?: IVariableItem[]
  /** Custom typography tokens — flattened by tokenType. */
  customTokens: IVariableItem[]
}
