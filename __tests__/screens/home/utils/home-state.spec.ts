/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { capabilities, signedInConfig } from '@tests/helpers/fake-plugin-ui'
import { describe, expect, it } from 'vitest'
import { translatorFor } from '@/i18n'
import { buildHomeAreas, getHomeState, planLabel } from '@/screens/home/utils/home-state'
import { EMPTY_CONFIG } from '@/utils/config'

const en = translatorFor('en-US')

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
    expect(planLabel(capabilities(), en)).toBe('Free plan')
    expect(planLabel({ ...capabilities(), planType: 'TEAM' }, en)).toBe('Team plan')
    expect(planLabel({ ...capabilities(), isTrialActive: true }, en)).toBe('Trial')
  })
})

describe('buildHomeAreas', () => {
  it('shows empty states before the first sync and credits on a free plan', () => {
    const areas = buildHomeAreas(
      {
        tokenCount: 0,
        collectionsCount: null,
        capabilities: capabilities(),
        lastSynced: null,
        formatCount: 9,
      },
      en,
    )

    expect(areas.tokens.statuses).toEqual([
      { label: '0 tokens', on: false },
      { label: 'No collections yet', on: false },
    ])
    expect(areas.figma.statuses).toEqual([
      { label: 'Not synced yet', on: false },
      { label: '50 credits left', on: true },
    ])
    expect(areas.export.statuses).toEqual([{ label: '9 formats', on: false }])
  })

  it('counts collections and shows the plan instead of credits on a paid plan', () => {
    const areas = buildHomeAreas(
      {
        tokenCount: 12,
        collectionsCount: 1,
        capabilities: { ...capabilities(), planType: 'PRO' },
        lastSynced: 'Today at 10:00',
        formatCount: 9,
      },
      en,
    )

    expect(areas.tokens.statuses.map((s) => s.label)).toEqual(['12 tokens', '1 collection'])
    expect(areas.figma.statuses).toEqual([
      { label: 'Last sync Today at 10:00', on: true },
      { label: 'Pro plan', on: true },
    ])
  })
})
