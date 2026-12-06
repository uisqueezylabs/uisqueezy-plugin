// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * Which plugin actions the signed-in user may start in the active project. Shared by the UI
 * (buttons, notices) and the main thread (checked again right before writing anything).
 *
 * Sync to Figma ends with a push ack and Pull from Figma writes tokens: both need write access
 * (OWNER, ADMIN, EDITOR). `capabilities.permissions.write` says so without credits mixed in
 * (figma-plugin-backend-answers-2026-12.md §3–4). Older servers have no `permissions`: there the
 * role decides, and `actions.tokenUpdate.reason` tells a role limit from missing credits.
 */

import type { IPluginCapabilities } from '@/types'

export type GatedAction = 'syncToFigma' | 'pullFromFigma'
export type GateReason = 'read_only' | 'permission_denied' | 'insufficient_credits' | 'plan_limit'

export interface IActionGate {
  allowed: boolean
  reason: GateReason | null
  /** Shown next to the action: why it is disabled, or a note on an allowed action. */
  message: string | null
  /** Informational (a role limit) rather than a problem to fix (credits, plan). */
  tone: 'info' | 'error' | null
}

export const SYNC_WITHOUT_CREDITS_MESSAGE =
  'Not enough credits to record a sync in UISqueezy right now. Sync still updates this Figma file; ' +
  'UISqueezy records it once credits are available.'

export const READ_ONLY_MESSAGE =
  'You have view access to this project. Ask a project owner or admin for Editor access to sync or pull.'

const ALLOWED: IActionGate = { allowed: true, reason: null, message: null, tone: null }

/**
 * true/false when the capabilities say so, null when unknown (not signed in, legacy API key,
 * capabilities not loaded yet). Unknown is not a refusal: the server still decides.
 */
export function canWriteToProject(caps: IPluginCapabilities | null | undefined): boolean | null {
  if (!caps) return null
  if (typeof caps.permissions?.write === 'boolean') return caps.permissions.write
  if (caps.role === 'VIEWER') return false
  if (caps.role === 'OWNER' || caps.role === 'ADMIN' || caps.role === 'EDITOR') return true
  return caps.actions.tokenUpdate.reason !== 'permission_denied'
}

function creditMessage(caps: IPluginCapabilities, cost?: number): string {
  const needs = cost ? `This action needs ${cost} credits, you have ${caps.credits.balance}. ` : ''
  return `Not enough credits. ${needs}Wait for your credits to reset or upgrade your plan.`
}

/**
 * Sync without credits stays allowed: the Figma file is written first and only the ack costs
 * credits, so the ack waits in the plugin until credits are back (see push/pending-ack.ts).
 */
export function gateAction(caps: IPluginCapabilities | null | undefined, action: GatedAction): IActionGate {
  if (!caps) return ALLOWED

  if (canWriteToProject(caps) === false) {
    return { allowed: false, reason: 'read_only', message: READ_ONLY_MESSAGE, tone: 'info' }
  }

  const capability = caps.actions[action]
  if (!capability || capability.allowed) return ALLOWED

  if (action === 'syncToFigma' && capability.reason === 'insufficient_credits') {
    return { allowed: true, reason: 'insufficient_credits', message: SYNC_WITHOUT_CREDITS_MESSAGE, tone: 'info' }
  }

  switch (capability.reason) {
    case 'insufficient_credits':
      return {
        allowed: false,
        reason: 'insufficient_credits',
        message: creditMessage(caps, capability.cost),
        tone: 'error',
      }
    case 'plan_limit':
      return {
        allowed: false,
        reason: 'plan_limit',
        message: 'This action is not available on your current plan.',
        tone: 'error',
      }
    default:
      return {
        allowed: false,
        reason: 'permission_denied',
        message: 'You do not have permission to do this in this project.',
        tone: 'error',
      }
  }
}

/**
 * The one gate worth a notice: a blocking one first (a role limit explains both actions), then a
 * note on an allowed action.
 */
export function primaryGate(caps: IPluginCapabilities | null | undefined): IActionGate | null {
  const gates = [gateAction(caps, 'syncToFigma'), gateAction(caps, 'pullFromFigma')]
  return gates.find((gate) => !gate.allowed) ?? gates.find((gate) => gate.message) ?? null
}
