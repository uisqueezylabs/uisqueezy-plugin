/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { session } from '@tests/helpers/fake-api'
import { describe, expect, it } from 'vitest'
import type { IConfig, IPluginCapabilities, IProjectSummary } from '@/types'
import { ProjectConfig } from '@/utils/config/project.config'

const summary = (id: string, extra: Partial<IProjectSummary> = {}): IProjectSummary => ({
  id,
  name: `Project ${id}`,
  ...extra,
})
const capabilities = (projectId: string) => ({ projectId }) as IPluginCapabilities

const config = (overrides: Partial<IConfig> = {}): IConfig => ({
  ...ProjectConfig.EMPTY,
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

describe('ProjectConfig.upsert', () => {
  it('replaces an existing project and moves it to the end', () => {
    const projects = [
      { projectId: 'a', projectName: 'A' },
      { projectId: 'b', projectName: 'B' },
    ]

    expect(ProjectConfig.upsert(projects, { projectId: 'a', projectName: 'A2' })).toEqual([
      { projectId: 'b', projectName: 'B' },
      { projectId: 'a', projectName: 'A2' },
    ])
  })
})

describe('ProjectConfig.filterAccessible', () => {
  it('drops deleted and inactive projects', () => {
    const projects = [summary('ok'), summary('deleted', { deleted: true }), summary('inactive', { isActive: false })]

    expect(ProjectConfig.filterAccessible(projects).map((project) => project.id)).toEqual(['ok'])
  })
})

describe('ProjectConfig.withActive', () => {
  it('adds the active project to the saved list and marks it active', () => {
    const next = ProjectConfig.withActive({ ...ProjectConfig.EMPTY, projectId: 'p9', projectName: 'Nine' })

    expect(next.activeProjectId).toBe('p9')
    expect(next.projects).toEqual([{ projectId: 'p9', projectName: 'Nine' }])
  })
})

describe('ProjectConfig.applyInit', () => {
  it('keeps saved projects the user can still open and activates the stored project', () => {
    const next = ProjectConfig.applyInit(ProjectConfig.EMPTY, {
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

  it('lists every accessible project but links none when the file is not linked', () => {
    const next = ProjectConfig.applyInit(ProjectConfig.EMPTY, {
      type: 'init',
      projectId: '',
      projects: [{ projectId: 'gone' }],
      availableProjects: [summary('p1'), summary('p2', { deleted: true })],
    })

    expect(next.projectId).toBe('')
    expect(next.projects).toEqual([{ projectId: 'p1', projectName: 'Project p1' }])
  })

  it('keeps the previous session and capabilities when the message leaves them out', () => {
    const prev = config({ capabilities: capabilities('p1') })

    const next = ProjectConfig.applyInit(prev, { type: 'init', projectId: 'p1', availableProjects: [summary('p1')] })

    expect(next.session).toBe(prev.session)
    expect(next.capabilities).toBe(prev.capabilities)
  })
})

describe('ProjectConfig.applyProjects', () => {
  it('stores the new session on auth success and activates the requested project', () => {
    const newSession = session({ accessToken: 'access-2' })

    const next = ProjectConfig.applyProjects(ProjectConfig.EMPTY, {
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

    const next = ProjectConfig.applyProjects(prev, {
      type: 'projects-success',
      projects: [summary('p3')],
      activeProjectId: 'p3',
    })

    expect(next.session).toBe(prev.session)
    expect(next.projectId).toBe('p3')
  })

  it('links no project when the file is not linked', () => {
    const next = ProjectConfig.applyProjects(config(), { type: 'projects-success', projects: [summary('p3')] })

    expect(next.projectId).toBe('')
    expect(next.capabilities).toBeNull()
    expect(next.availableProjects.map((project) => project.id)).toEqual(['p3'])
  })
})

describe('ProjectConfig.renameActive', () => {
  it('updates the name in the config and the saved list', () => {
    const next = ProjectConfig.renameActive(config(), 'Renamed')

    expect(next.projectName).toBe('Renamed')
    expect(next.projects).toContainEqual({ projectId: 'p1', projectName: 'Renamed' })
  })

  it('keeps the current name when none is given', () => {
    expect(ProjectConfig.renameActive(config(), undefined).projectName).toBe('Project p1')
  })
})

describe('ProjectConfig.select', () => {
  it('activates a saved project', () => {
    const next = ProjectConfig.select(config(), 'p2')

    expect(next?.projectId).toBe('p2')
    expect(next?.activeProjectId).toBe('p2')
    expect(next?.projectName).toBe('Project p2')
  })

  it('returns null for an unknown project', () => {
    expect(ProjectConfig.select(config(), 'nope')).toBeNull()
  })
})

describe('ProjectConfig.remove', () => {
  it('unlinks the file when its project is removed', () => {
    const next = ProjectConfig.remove(config({ capabilities: capabilities('p1') }), 'p1')

    expect(next.projectId).toBe('')
    expect(next.activeProjectId).toBe('')
    expect(next.projects).toEqual([{ projectId: 'p2', projectName: 'Project p2' }])
    expect(next.availableProjects.map((project) => project.id)).toEqual(['p2'])
    expect(next.capabilities).toBeNull()
    expect(next.session).toBeTruthy()
  })

  it('keeps the linked project when another one is removed', () => {
    const next = ProjectConfig.remove(config({ capabilities: capabilities('p1') }), 'p2')

    expect(next.projectId).toBe('p1')
    expect(next.capabilities?.projectId).toBe('p1')
  })

  it('leaves no active project when the last one is removed', () => {
    const next = ProjectConfig.remove(config({ projects: [{ projectId: 'p1' }] }), 'p1')

    expect(next.projectId).toBe('')
    expect(next.projects).toEqual([])
  })
})

describe('ProjectConfig.endSession', () => {
  it('clears the session, projects from the backend and capabilities but keeps saved projects', () => {
    const prev = config({ capabilities: capabilities('p1') })

    const next = ProjectConfig.endSession(prev)

    expect(next.session).toBeNull()
    expect(next.availableProjects).toEqual([])
    expect(next.capabilities).toBeNull()
    expect(next.projects).toBe(prev.projects)
  })
})
