// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * Which plugin actions the signed-in user may start in the active project. Shared by the UI
 * (buttons, notices) and the main thread (checked again right before writing anything).
 *
 * Sync to Figma ends with a push ack and Pull from Figma writes tokens: both need write access
 * (OWNER, ADMIN, EDITOR). `capabilities.actions.syncToFigma` only checks read access, so it must
 * not be the gate for a write (uisqueezy-backend/docs/figma-plugin-handoff-2026-11.md §4.1, §9.3).
 * `actions.tokenUpdate` is the write capability, but it is also false when credits run out; the
 * role and its `reason` tell the two apart.
 */

import type { PluginCapabilities } from '../types'

export type GatedAction = 'syncToFigma' | 'pullFromFigma'
export type GateReason = 'read_only' | 'permission_denied' | 'insufficient_credits' | 'plan_limit'

export interface ActionGate {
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

const ALLOWED: ActionGate = { allowed: true, reason: null, message: null, tone: null }

/**
 * true/false when the capabilities say so, null when unknown (not signed in, legacy API key,
 * capabilities not loaded yet). Unknown is not a refusal: the server still decides.
 */
export function canWriteToProject(caps: PluginCapabilities | null | undefined): boolean | null {
  if (!caps) return null
  if (caps.role === 'VIEWER') return false
  if (caps.role === 'OWNER' || caps.role === 'ADMIN' || caps.role === 'EDITOR') return true
  return caps.actions.tokenUpdate.reason !== 'permission_denied'
}

function creditMessage(caps: PluginCapabilities, cost?: number): string {
  const needs = cost ? `This action needs ${cost} credits, you have ${caps.credits.balance}. ` : ''
  return `Not enough credits. ${needs}Wait for your credits to reset or upgrade your plan.`
}

export function gateAction(caps: PluginCapabilities | null | undefined, action: GatedAction): ActionGate {
  if (!caps) return ALLOWED

  if (canWriteToProject(caps) === false) {
    return { allowed: false, reason: 'read_only', message: READ_ONLY_MESSAGE, tone: 'info' }
  }

  const capability = caps.actions[action]
  if (!capability || capability.allowed) return ALLOWED

  // Sync writes the Figma file first and only the ack costs credits: without credits the ack
  // waits in the plugin and is sent once credits are back (push/pending-ack.ts).
  if (action === 'syncToFigma' && capability.reason === 'insufficient_credits') {
    return { allowed: true, reason: 'insufficient_credits', message: SYNC_WITHOUT_CREDITS_MESSAGE, tone: 'info' }
  }

  switch (capability.reason) {
    case 'insufficient_credits':
      return { allowed: false, reason: 'insufficient_credits', message: creditMessage(caps, capability.cost), tone: 'error' }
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
export function primaryGate(caps: PluginCapabilities | null | undefined): ActionGate | null {
  const gates = [gateAction(caps, 'syncToFigma'), gateAction(caps, 'pullFromFigma')]
  return gates.find(gate => !gate.allowed) ?? gates.find(gate => gate.message) ?? null
}
