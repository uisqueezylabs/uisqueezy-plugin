/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { capabilities, signedInConfig } from '@tests/helpers/fake-plugin-ui'
import { describe, expect, it } from 'vitest'
import { translatorFor } from '@/i18n'
import { buildAccessItems, getSettingsState, withSelectedProject } from '@/screens/settings/utils/settings-state'
import { EMPTY_CONFIG } from '@/utils/config'

const en = translatorFor('en-US')

const organizations = [
  { id: 'o1', name: 'One' },
  { id: 'o2', name: 'Two' },
]

describe('getSettingsState', () => {
  it('is signed out for an empty config', () => {
    const state = getSettingsState(EMPTY_CONFIG)

    expect(state.isSignedIn).toBe(false)
    expect(state.activeProject).toBeUndefined()
    expect(state.canSync).toBe(false)
  })

  it('finds the active project and allows syncing it', () => {
    const state = getSettingsState(signedInConfig())

    expect(state.isSignedIn).toBe(true)
    expect(state.activeProject).toEqual({ id: 'p1', name: 'Project p1' })
    expect(state.canSync).toBe(true)
    expect(state.saveOnly).toBe(false)
  })

  it('picks the config organization, then the user organization, when it is listed', () => {
    expect(getSettingsState(signedInConfig({ organizations, organizationId: 'o2' })).organizationId).toBe('o2')
    expect(getSettingsState(signedInConfig({ organizations, organizationId: 'missing' })).organizationId).toBe('')

    const config = signedInConfig({ organizations })
    config.session = { ...config.session!, user: { ...config.session!.user, organizationId: 'o1' } }
    expect(getSettingsState(config).organizationId).toBe('o1')
  })

  it('offers save only to read-only members', () => {
    const state = getSettingsState(signedInConfig({ capabilities: { ...capabilities(), role: 'VIEWER' } }))

    expect(state.saveOnly).toBe(true)
    expect(state.canSync).toBe(false)
  })
})

describe('withSelectedProject', () => {
  const config = signedInConfig({
    availableProjects: [
      { id: 'p1', name: 'Project p1' },
      { id: 'p2', name: 'Project p2' },
    ],
  })

  it('makes the project active and lists every available project', () => {
    const next = withSelectedProject(config, 'p2')

    expect(next).toMatchObject({ projectId: 'p2', projectName: 'Project p2', activeProjectId: 'p2' })
    expect(next?.projects).toEqual([
      { projectId: 'p1', projectName: 'Project p1' },
      { projectId: 'p2', projectName: 'Project p2' },
    ])
  })

  it('returns null for an unknown project', () => {
    expect(withSelectedProject(config, 'nope')).toBeNull()
  })
})

describe('buildAccessItems', () => {
  it('shows role, plan and credits on a free plan', () => {
    expect(buildAccessItems(capabilities(), en)).toEqual([
      { label: 'Role', value: 'Editor' },
      { label: 'Plan', value: 'Free' },
      { label: 'Credits left today', value: '50' },
    ])
  })

  it('marks a trial and hides credits during it', () => {
    expect(buildAccessItems({ ...capabilities(), planType: 'PRO', isTrialActive: true, role: null }, en)).toEqual([
      { label: 'Role', value: 'None' },
      { label: 'Plan', value: 'Pro trial' },
    ])
  })
})
