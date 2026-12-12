/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export type GatedAction = 'syncToFigma' | 'pullFromFigma' | 'tokenCreate' | 'tokenUpdate' | 'tokenDelete'
export type GateReason = 'read_only' | 'permission_denied' | 'insufficient_credits' | 'plan_limit'

export interface IActionGate {
  allowed: boolean
  reason: GateReason | null
  /** Shown next to the action: why it is disabled, or a note on an allowed action. */
  message: string | null
  /** Informational (a role limit) rather than a problem to fix (credits, plan). */
  tone: 'info' | 'error' | null
}
