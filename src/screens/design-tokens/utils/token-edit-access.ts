/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ActionGate } from '@/shared/permissions/action.gate'
import type { DesignTokenSource, IConfig } from '@/types'
import type { TokenEditAccess } from '../types'

/**
 * Who may edit tokens here: anyone in the open Figma file (signed out); in a linked UISqueezy
 * project only members who can write, like the client.
 */
export function tokenEditAccess(source: DesignTokenSource | null, config: IConfig): TokenEditAccess | null {
  if (source === 'figma') return { mode: 'file' }
  if (source !== 'uisqueezy' || !config.session || !config.projectId) return null
  const caps = config.capabilities ?? null
  if (ActionGate.canWriteToProject(caps) === false) return null
  const gate = ActionGate.forAction(caps, 'tokenCreate')
  return {
    mode: 'project',
    projectId: config.projectId,
    cost: caps?.actions.tokenUpdate.cost ?? null,
    blocked: gate.allowed ? null : gate.message,
  }
}
