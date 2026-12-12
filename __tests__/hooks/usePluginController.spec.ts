/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, renderHook } from '@testing-library/react'
import { session } from '@tests/helpers/fake-api'
import { capabilities, sendToUI, stubPluginBridge } from '@tests/helpers/fake-plugin-ui'
import { withRouter } from '@tests/helpers/router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePluginController } from '@/hooks/usePluginController'
import { FIGMA_FILE_SOURCE_ID, type IPushDecisions, type IPushReview } from '@/shared'
import type { IDesignTokensView } from '@/types'

const fileView: IDesignTokensView = {
  projectId: FIGMA_FILE_SOURCE_ID,
  source: 'figma',
  generatedAt: '',
  collections: [],
  textStyles: [],
  effectStyles: [],
  unsupported: [],
  deletedInUISqueezy: 0,
  variableCount: 4,
  styleCount: 0,
}

const color = { hex: '#fff', number: 50, hsl: { h: 0, s: 0, l: 100 } }

function setup() {
  const posted = stubPluginBridge()
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
  const hook = renderHook(() => usePluginController(), { wrapper: withRouter() })
  return { posted, ...hook }
}

/** Posted messages without the open file reads (the plugin reads the file whenever it is not linked). */
const withoutFileReads = (posted: unknown[]) => posted.filter((msg) => (msg as { source?: string }).source !== 'figma')

function signIn() {
  sendToUI({
    type: 'auth-success',
    session: session(),
    projects: [
      { id: 'p1', name: 'Project p1' },
      { id: 'p2', name: 'Project p2' },
    ],
    activeProjectId: 'p1',
    capabilities: capabilities('p1'),
  })
}

describe('usePluginController', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('stores the projects and session after sign in', () => {
    const { result } = setup()

    signIn()

    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.config.projectId).toBe('p1')
    expect(result.current.config.projects.map((project) => project.projectId)).toEqual(['p1', 'p2'])
  })

  it('applies module replies for the active project only', () => {
    const { result } = setup()
    signIn()

    sendToUI({ type: 'module-success', projectId: 'p2', module: 'colors', tokens: { palette: [color] } })
    expect(result.current.tokens.tokens).toBeNull()

    sendToUI({
      type: 'module-success',
      projectId: 'p1',
      module: 'colors',
      tokens: { projectName: 'Renamed', palette: [color] },
    })
    expect(result.current.tokens.tokenCount).toBe(1)
    expect(result.current.config.projectName).toBe('Renamed')
  })

  it('loads colors and the Figma collections when the Tokens screen opens', () => {
    const { result, posted } = setup()
    signIn()

    act(() => result.current.navigate('variables'))

    expect(result.current.screen).toBe('variables')
    expect(posted).toContainEqual({ type: 'fetch-module', projectId: 'p1', module: 'colors' })
    expect(posted).toContainEqual({ type: 'fetch-collections', projectId: 'p1' })
  })

  it('opens Collections on one token and forgets it on the next screen', () => {
    const { result } = setup()

    act(() => result.current.designTokens.showToken({ collectionId: 'c1', name: 'brand' }))
    expect(result.current.screen).toBe('collections')
    expect(result.current.designTokens.focus).toEqual({ collectionId: 'c1', name: 'brand' })

    act(() => result.current.navigate('variables'))
    expect(result.current.designTokens.focus).toBeNull()
  })

  it('reads the screen data again when the same screen opens again', () => {
    const { result, posted } = setup()
    signIn()
    const asked = () => posted.filter((msg) => (msg as { type?: string }).type === 'fetch-collections').length

    act(() => result.current.navigate('collections'))
    const first = asked()
    act(() => result.current.navigate('collections'))
    expect(asked()).toBe(first + 1)
  })

  it('starts a sync with the active project saved', () => {
    const { result, posted } = setup()
    signIn()

    act(() => result.current.actions.syncToFigma())

    expect(result.current.sync.status).toBe('syncing')
    expect(posted[posted.length - 1]).toMatchObject({ type: 'sync', projectId: 'p1', activeProjectId: 'p1' })
  })

  it('does not sync when the action is not allowed', () => {
    const { result, posted } = setup()
    sendToUI({
      type: 'auth-success',
      session: session(),
      projects: [{ id: 'p1', name: 'Project p1' }],
      capabilities: capabilities('p1', { syncToFigma: { allowed: false, reason: 'permission_denied' } }),
    })

    act(() => result.current.actions.syncToFigma())

    expect(withoutFileReads(posted)).toEqual([])
    expect(result.current.sync.status).toBe('idle')
  })

  it('shows a push review on the Overview screen and applies the decisions', () => {
    const { result, posted } = setup()
    signIn()
    act(() => result.current.navigate('settings'))

    sendToUI({ type: 'push-review', review: { projectId: 'p1' } as IPushReview })
    expect(result.current.screen).toBe('home')
    expect(result.current.sync.status).toBe('reviewing')

    const decisions: IPushDecisions = { overwriteTokenIds: [], deleteVariableIds: [], allowUnlinked: false }
    act(() => result.current.actions.applyPush(decisions))
    expect(posted[posted.length - 1]).toEqual({ type: 'push-apply', projectId: 'p1', decisions })
    expect(result.current.sync.pushReview).toBeNull()
  })

  it('shows a successful pull for a few seconds', () => {
    const { result } = setup()
    signIn()

    sendToUI({ type: 'pull-success', count: 3 })
    expect(result.current.sync.status).toBe('pull-success')

    act(() => vi.advanceTimersByTime(3000))
    expect(result.current.sync.status).toBe('idle')
  })

  it('clears project data when the session ends', () => {
    const { result } = setup()
    signIn()
    sendToUI({ type: 'module-success', projectId: 'p1', module: 'colors', tokens: { palette: [color] } })

    sendToUI({ type: 'session-ended', message: 'Signed out elsewhere' })

    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.tokens.tokens).toBeNull()
    expect(result.current.sync.status).toBe('error')
    expect(result.current.sync.errorMessage).toBe('Signed out elsewhere')
  })

  it('unlinks the file, and stays signed in, when its project is removed', () => {
    const { result, posted } = setup()
    sendToUI({
      type: 'auth-success',
      session: session(),
      projects: [{ id: 'p1', name: 'Project p1' }],
      activeProjectId: 'p1',
    })

    act(() => result.current.actions.forgetProject('p1'))

    expect(result.current.config.projectId).toBe('')
    expect(result.current.isAuthenticated).toBe(true)
    expect(withoutFileReads(posted).slice(-1)[0]).toMatchObject({ type: 'save-config', projectId: '' })
  })

  it('stays unlinked after sign in when the file is not linked', () => {
    const { result } = setup()
    sendToUI({ type: 'auth-success', session: session(), projects: [{ id: 'p1', name: 'Project p1' }] })

    expect(result.current.config.projectId).toBe('')
    expect(result.current.designTokens.source).toBe('figma')
  })

  it('compares the file with a linked design tokens project on Home', () => {
    const { result, posted } = setup()
    sendToUI({
      type: 'auth-success',
      session: session(),
      projects: [{ id: 'p1', name: 'Project p1' }],
      activeProjectId: 'p1',
      capabilities: { ...capabilities('p1'), tokenModel: 'design-tokens' },
    })

    expect(posted).toContainEqual({ type: 'fetch-sync-diff', projectId: 'p1' })
    expect(result.current.syncDiff.status).toBe('loading')

    const diff = { projectId: 'p1', changed: 2, onlyInFigma: 1, onlyInUISqueezy: 0, figmaCount: 5, uisqueezyCount: 4 }
    sendToUI({ type: 'sync-diff-success', projectId: 'p1', diff })
    expect(result.current.syncDiff.diff).toEqual(diff)

    // Another project's answer does not count
    sendToUI({ type: 'sync-diff-error', projectId: 'p2', message: 'nope' })
    expect(result.current.syncDiff.status).toBe('success')
  })

  it('does not compare legacy projects', () => {
    const { posted } = setup()
    signIn()

    expect(posted.some((msg) => (msg as { type: string }).type === 'fetch-sync-diff')).toBe(false)
  })

  it('creates a project for the open file and goes Home when it is ready', () => {
    const { result, posted } = setup()
    sendToUI({ type: 'auth-success', session: session(), projects: [{ id: 'p1', name: 'Project p1' }] })
    act(() => result.current.navigate('variables'))

    act(() => result.current.actions.createProject('Marketing site'))
    act(() => result.current.actions.createProject('Marketing site'))

    expect(posted.filter((msg) => (msg as { type: string }).type === 'create-project')).toEqual([
      { type: 'create-project', name: 'Marketing site' },
    ])
    expect(result.current.projectCreation.creating).toBe(true)

    sendToUI({ type: 'create-project-success', projectId: 'p9', projectName: 'Marketing site' })

    expect(result.current.projectCreation).toEqual({ creating: false, error: null })
    expect(result.current.screen).toBe('home')
  })

  it('shows why a project could not be created', () => {
    const { result } = setup()
    sendToUI({ type: 'auth-success', session: session(), projects: [] })

    act(() => result.current.actions.createProject('Site'))
    sendToUI({ type: 'create-project-error', message: 'Plan limit reached' })

    expect(result.current.projectCreation).toEqual({ creating: false, error: 'Plan limit reached' })
  })

  it('resets everything on sign out', () => {
    const { result, posted } = setup()
    signIn()

    act(() => result.current.actions.signOut())

    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.config.projects).toEqual([])
    expect(withoutFileReads(posted).slice(-1)[0]).toEqual({ type: 'plugin-logout' })
  })

  it('shows the open Figma file without signing in', () => {
    const { result, posted } = setup()

    expect(result.current.designTokens.source).toBe('figma')
    expect(posted).toContainEqual({ type: 'fetch-design-tokens', projectId: FIGMA_FILE_SOURCE_ID, source: 'figma' })

    sendToUI({ type: 'design-tokens-success', projectId: FIGMA_FILE_SOURCE_ID, view: fileView })
    expect(result.current.designTokens.view?.variableCount).toBe(4)

    act(() => result.current.navigate('variables'))
    expect(posted.filter((msg) => (msg as { source?: string }).source === 'figma')).toHaveLength(2)
    expect(result.current.designTokens.status).toBe('success')
  })

  it('opens Dev Mode on Inspect, read only on the open file, and keeps the selection and CSS names', () => {
    const { result, posted } = setup()
    sendToUI({ type: 'init', projectId: '', session: null, editor: 'dev' })

    expect(result.current.editor).toBe('dev')
    expect(result.current.screen).toBe('inspect')
    expect(result.current.designTokens.source).toBe('figma')
    expect(posted).toContainEqual({ type: 'fetch-dev-names' })

    const selection = { nodes: [{ id: '1:2', name: 'Card', type: 'FRAME', tokens: [], styles: [] }], total: 1 }
    sendToUI({ type: 'inspect-selection', selection })
    sendToUI({ type: 'dev-names-success', names: { v1: '--color-primary' } })
    expect(result.current.devMode).toEqual({ selection, names: { v1: '--color-primary' } })

    const namesAsked = () => posted.filter((msg) => (msg as { type: string }).type === 'fetch-dev-names').length
    const before = namesAsked()
    act(() => result.current.navigate('variables'))
    expect(namesAsked()).toBe(before + 1)
  })
})
