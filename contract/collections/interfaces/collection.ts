/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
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
