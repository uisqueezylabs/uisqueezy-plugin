/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type { IFigmaCollectionVariablePayload } from './variable'

export interface IFigmaCollectionPayload {
  id?: string
  figmaCollectionId?: string
  name: string
  defaultModeId?: string | null
  modes?: Array<{ id?: string; modeId?: string; name: string }>
  variables?: IFigmaCollectionVariablePayload[]
  metadata?: Record<string, unknown> | null
}
