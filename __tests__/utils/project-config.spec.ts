// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { session } from '@tests/helpers/fake-api'
import { describe, expect, it } from 'vitest'
import type { IConfig, IPluginCapabilities, IProjectSummary } from '@/types'
import {
  applyInitMessage,
  applyProjectsMessage,
  EMPTY_CONFIG,
  endSession,
  filterAccessibleProjects,
  removeProject,
  renameActiveProject,
  selectProject,
  upsertProject,
  withActiveProject,
} from '@/utils/project-config'

const summary = (id: string, extra: Partial<IProjectSummary> = {}): IProjectSummary => ({
  id,
  name: `Project ${id}`,
  ...extra,
})
const capabilities = (projectId: string) => ({ projectId }) as IPluginCapabilities

const config = (overrides: Partial<IConfig> = {}): IConfig => ({
  ...EMPTY_CONFIG,
  session: session(),
  projectId: 'p1',
  projectName: 'Project p1',
  activeProjectId: 'p1',
  projects: [
    { projectId: 'p1', projectName: 'Project p1' },
    { projectId: 'p2', projectName: 'Project p2' },
  ],
  availableProjects: [summary('p1'), summary('p2')],
  ...overrides,
})

describe('upsertProject', () => {
  it('replaces an existing project and moves it to the end', () => {
    const projects = [
      { projectId: 'a', projectName: 'A' },
      { projectId: 'b', projectName: 'B' },
    ]

    expect(upsertProject(projects, { projectId: 'a', projectName: 'A2' })).toEqual([
      { projectId: 'b', projectName: 'B' },
      { projectId: 'a', projectName: 'A2' },
    ])
  })
})

describe('filterAccessibleProjects', () => {
  it('drops deleted and inactive projects', () => {
    const projects = [summary('ok'), summary('deleted', { deleted: true }), summary('inactive', { isActive: false })]

    expect(filterAccessibleProjects(projects).map((project) => project.id)).toEqual(['ok'])
  })
})

describe('withActiveProject', () => {
  it('adds the active project to the saved list and marks it active', () => {
    const next = withActiveProject({ ...EMPTY_CONFIG, projectId: 'p9', projectName: 'Nine' })

    expect(next.activeProjectId).toBe('p9')
    expect(next.projects).toEqual([{ projectId: 'p9', projectName: 'Nine' }])
  })
})

describe('applyInitMessage', () => {
  it('keeps saved projects the user can still open and activates the stored project', () => {
    const next = applyInitMessage(EMPTY_CONFIG, {
      type: 'init',
      projectId: 'p2',
      projects: [{ projectId: 'p2', projectName: 'Two' }, { projectId: 'gone' }],
      availableProjects: [summary('p1'), summary('p2')],
      session: session(),
    })

    expect(next.projectId).toBe('p2')
    expect(next.projectName).toBe('Project p2')
    expect(next.projects).toEqual([{ projectId: 'p2', projectName: 'Two' }])
    expect(next.session).toEqual(session())
  })

  it('falls back to every accessible project when no saved project remains', () => {
    const next = applyInitMessage(EMPTY_CONFIG, {
      type: 'init',
      projectId: '',
      projects: [{ projectId: 'gone' }],
      availableProjects: [summary('p1'), summary('p2', { deleted: true })],
    })

    expect(next.projectId).toBe('p1')
    expect(next.projects).toEqual([{ projectId: 'p1', projectName: 'Project p1' }])
  })

  it('keeps the previous session and capabilities when the message leaves them out', () => {
    const prev = config({ capabilities: capabilities('p1') })

    const next = applyInitMessage(prev, { type: 'init', projectId: 'p1', availableProjects: [summary('p1')] })

    expect(next.session).toBe(prev.session)
    expect(next.capabilities).toBe(prev.capabilities)
  })
})

describe('applyProjectsMessage', () => {
  it('stores the new session on auth success and activates the requested project', () => {
    const newSession = session({ accessToken: 'access-2' })

    const next = applyProjectsMessage(EMPTY_CONFIG, {
      type: 'auth-success',
      session: newSession,
      projects: [summary('p1'), summary('p2')],
      activeProjectId: 'p2',
    })

    expect(next.session).toBe(newSession)
    expect(next.projectId).toBe('p2')
    expect(next.projects.map((project) => project.projectId)).toEqual(['p1', 'p2'])
    expect(next.capabilities).toBeNull()
  })

  it('keeps the session on a projects refresh', () => {
    const prev = config()

    const next = applyProjectsMessage(prev, { type: 'projects-success', projects: [summary('p3')] })

    expect(next.session).toBe(prev.session)
    expect(next.projectId).toBe('p3')
  })
})

describe('renameActiveProject', () => {
  it('updates the name in the config and the saved list', () => {
    const next = renameActiveProject(config(), 'Renamed')

    expect(next.projectName).toBe('Renamed')
    expect(next.projects).toContainEqual({ projectId: 'p1', projectName: 'Renamed' })
  })

  it('keeps the current name when none is given', () => {
    expect(renameActiveProject(config(), undefined).projectName).toBe('Project p1')
  })
})

describe('selectProject', () => {
  it('activates a saved project', () => {
    const next = selectProject(config(), 'p2')

    expect(next?.projectId).toBe('p2')
    expect(next?.activeProjectId).toBe('p2')
    expect(next?.projectName).toBe('Project p2')
  })

  it('returns null for an unknown project', () => {
    expect(selectProject(config(), 'nope')).toBeNull()
  })
})

describe('removeProject', () => {
  it('activates the first remaining project and drops capabilities of the removed one', () => {
    const next = removeProject(config({ capabilities: capabilities('p1') }), 'p1')

    expect(next.projectId).toBe('p2')
    expect(next.projects).toEqual([{ projectId: 'p2', projectName: 'Project p2' }])
    expect(next.availableProjects.map((project) => project.id)).toEqual(['p2'])
    expect(next.capabilities).toBeNull()
  })

  it('keeps capabilities that belong to the next project', () => {
    const next = removeProject(config({ capabilities: capabilities('p2') }), 'p1')

    expect(next.capabilities?.projectId).toBe('p2')
  })

  it('leaves no active project when the last one is removed', () => {
    const next = removeProject(config({ projects: [{ projectId: 'p1' }] }), 'p1')

    expect(next.projectId).toBe('')
    expect(next.projects).toEqual([])
  })
})

describe('endSession', () => {
  it('clears the session, projects from the backend and capabilities but keeps saved projects', () => {
    const prev = config({ capabilities: capabilities('p1') })

    const next = endSession(prev)

    expect(next.session).toBeNull()
    expect(next.availableProjects).toEqual([])
    expect(next.capabilities).toBeNull()
    expect(next.projects).toBe(prev.projects)
  })
})
