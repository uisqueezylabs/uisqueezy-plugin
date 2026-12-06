/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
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
