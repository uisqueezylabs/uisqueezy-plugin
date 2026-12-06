// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import {
  canWriteToProject,
  gateAction,
  primaryGate,
  READ_ONLY_MESSAGE,
  SYNC_WITHOUT_CREDITS_MESSAGE,
} from '@plugin/permissions'
import { describe, expect, it } from 'vitest'
import type { IPluginActionCapability, IPluginCapabilities } from '@/types'

const allowed: IPluginActionCapability = { allowed: true, reason: null, cost: 10 }
const denied: IPluginActionCapability = { allowed: false, reason: 'permission_denied', cost: 10 }
const broke: IPluginActionCapability = { allowed: false, reason: 'insufficient_credits', cost: 10 }

function caps(
  overrides: Partial<IPluginCapabilities> = {},
  actions: Partial<IPluginCapabilities['actions']> = {},
): IPluginCapabilities {
  return {
    projectId: 'p1',
    role: 'EDITOR',
    planType: 'FREE',
    isTrialActive: false,
    credits: { balance: 50, resetAt: null },
    ...overrides,
    actions: {
      readTokens: { allowed: true, reason: null },
      syncToFigma: allowed,
      pullFromFigma: allowed,
      tokenCreate: allowed,
      tokenUpdate: allowed,
      tokenDelete: allowed,
      ...actions,
    },
  }
}

describe('plugin permissions', () => {
  it('lets editors, admins and owners sync and pull', () => {
    for (const role of ['OWNER', 'ADMIN', 'EDITOR'] as const) {
      expect(gateAction(caps({ role }), 'syncToFigma').allowed).toBe(true)
      expect(gateAction(caps({ role }), 'pullFromFigma').allowed).toBe(true)
    }
  })

  it('blocks a viewer from syncing even when the backend reports syncToFigma as allowed', () => {
    // syncToFigma only checks read access; the push ack needs write access.
    const viewer = caps({ role: 'VIEWER' }, { syncToFigma: allowed, pullFromFigma: denied, tokenUpdate: denied })

    expect(gateAction(viewer, 'syncToFigma')).toEqual({
      allowed: false,
      reason: 'read_only',
      message: READ_ONLY_MESSAGE,
      tone: 'info',
    })
    expect(gateAction(viewer, 'pullFromFigma').reason).toBe('read_only')
    expect(primaryGate(viewer)?.reason).toBe('read_only')
  })

  it('does not mistake running out of credits for a read-only role', () => {
    const editor = caps(
      { credits: { balance: 3, resetAt: null } },
      {
        syncToFigma: broke,
        pullFromFigma: broke,
        tokenUpdate: broke,
      },
    )

    expect(canWriteToProject(editor)).toBe(true)
    const gate = gateAction(editor, 'pullFromFigma')
    expect(gate.reason).toBe('insufficient_credits')
    expect(gate.tone).toBe('error')
    expect(gate.message).toContain('needs 10 credits, you have 3')
  })

  it('lets an editor without credits sync, with a note, but not pull', () => {
    const editor = caps(
      { credits: { balance: 0, resetAt: null } },
      {
        syncToFigma: broke,
        pullFromFigma: broke,
        tokenUpdate: broke,
      },
    )

    const sync = gateAction(editor, 'syncToFigma')
    expect(sync).toMatchObject({ allowed: true, reason: 'insufficient_credits', tone: 'info' })
    expect(sync.message).toBe(SYNC_WITHOUT_CREDITS_MESSAGE)
    expect(gateAction(editor, 'pullFromFigma').allowed).toBe(false)
    expect(primaryGate(editor)?.reason).toBe('insufficient_credits')
    expect(primaryGate(editor)?.allowed).toBe(false)
  })

  it('without a role falls back to the write capability', () => {
    expect(canWriteToProject(caps({ role: null }, { tokenUpdate: denied }))).toBe(false)
    expect(canWriteToProject(caps({ role: null }, { tokenUpdate: broke }))).toBe(true)
  })

  it('prefers permissions.write over the role when the server sends it', () => {
    const editorWithoutWrite = { ...caps({ role: 'EDITOR' }), permissions: { read: true, write: false, manage: false } }
    expect(canWriteToProject(editorWithoutWrite)).toBe(false)
    expect(gateAction(editorWithoutWrite, 'syncToFigma').reason).toBe('read_only')

    const writer = {
      ...caps({ role: null }, { tokenUpdate: denied }),
      permissions: { read: true, write: true, manage: false },
    }
    expect(canWriteToProject(writer)).toBe(true)
  })

  it('leaves the decision to the server when capabilities are unknown', () => {
    expect(canWriteToProject(null)).toBeNull()
    expect(gateAction(null, 'syncToFigma').allowed).toBe(true)
    expect(primaryGate(undefined)).toBeNull()
  })

  it('reports plan limits and other refusals', () => {
    const planLimited = caps({}, { pullFromFigma: { allowed: false, reason: 'plan_limit' } })
    expect(gateAction(planLimited, 'pullFromFigma').reason).toBe('plan_limit')
    expect(gateAction(planLimited, 'syncToFigma').allowed).toBe(true)
    expect(primaryGate(planLimited)?.reason).toBe('plan_limit')
  })
})
