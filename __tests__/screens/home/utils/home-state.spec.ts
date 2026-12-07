/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { capabilities, signedInConfig } from '@tests/helpers/fake-plugin-ui'
import { describe, expect, it } from 'vitest'
import { buildProjectStats, getHomeState, planLabel } from '@/screens/home/utils/home-state'
import { EMPTY_CONFIG } from '@/utils/config'

describe('getHomeState', () => {
  it('is signed out and not configured for an empty config', () => {
    const state = getHomeState(EMPTY_CONFIG, 'idle')

    expect(state.isSignedIn).toBe(false)
    expect(state.isConfigured).toBe(false)
    expect(state.disableSync).toBe(true)
    expect(state.disablePull).toBe(true)
    expect(state.projectName).toBe('')
  })

  it('enables both actions for a signed-in project with full permissions', () => {
    const state = getHomeState(signedInConfig(), 'idle')

    expect(state.isConfigured).toBe(true)
    expect(state.disableSync).toBe(false)
    expect(state.disablePull).toBe(false)
    expect(state.gate).toBeNull()
    expect(state.projectName).toBe('Project p1')
  })

  it('disables both actions while busy', () => {
    for (const status of ['syncing', 'pulling'] as const) {
      const state = getHomeState(signedInConfig(), status)
      expect(state.isBusy).toBe(true)
      expect(state.disableSync).toBe(true)
      expect(state.disablePull).toBe(true)
    }
  })

  it('disables an action its gate denies and exposes the gate', () => {
    const config = signedInConfig({
      capabilities: capabilities('p1', { syncToFigma: { allowed: false, reason: 'plan_limit' } }),
    })
    const state = getHomeState(config, 'idle')

    expect(state.syncGate.allowed).toBe(false)
    expect(state.disableSync).toBe(true)
    expect(state.disablePull).toBe(false)
    expect(state.gate?.allowed).toBe(false)
  })

  it('falls back to the first 8 characters of the project id', () => {
    const state = getHomeState(signedInConfig({ projectName: '', projectId: '0123456789abcdef' }), 'idle')
    expect(state.projectName).toBe('01234567')
  })
})

describe('planLabel', () => {
  it('names the plan, or Trial while a trial runs', () => {
    expect(planLabel(capabilities())).toBe('Free plan')
    expect(planLabel({ ...capabilities(), planType: 'TEAM' })).toBe('Team plan')
    expect(planLabel({ ...capabilities(), isTrialActive: true })).toBe('Trial')
  })
})

describe('buildProjectStats', () => {
  it('shows empty texts before the first sync and credits on a free plan', () => {
    const stats = buildProjectStats({
      tokenCount: 0,
      collectionsCount: null,
      capabilities: capabilities(),
      lastSynced: null,
    })

    expect(stats).toEqual([
      { label: 'Variables', value: null, emptyText: 'Not synced' },
      { label: 'Credits left', value: 50 },
      { label: 'Last sync', value: null, emptyText: 'Not yet' },
    ])
  })

  it('adds collections once known and hides credits on a paid plan', () => {
    const stats = buildProjectStats({
      tokenCount: 12,
      collectionsCount: 3,
      capabilities: { ...capabilities(), planType: 'PRO' },
      lastSynced: 'Today at 10:00',
    })

    expect(stats.map((stat) => [stat.label, stat.value])).toEqual([
      ['Variables', 12],
      ['Collections', 3],
      ['Last sync', 'Today at 10:00'],
    ])
  })
})
