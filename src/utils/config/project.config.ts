/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IAuthSuccessMessage, IConfig, IInitMessage, IProjectConfig, IProjectsSuccessMessage } from '@/types'

/** Pure helpers for the UI plugin config shape (`IConfig`). */
export class ProjectConfig {
  static readonly EMPTY: IConfig = {
    projectId: '',
    projectName: '',
    activeProjectId: '',
    projects: [],
    session: null,
    availableProjects: [],
    capabilities: null,
  }

  static upsert(projects: IProjectConfig[], project: IProjectConfig): IProjectConfig[] {
    return [...projects.filter((item) => item.projectId !== project.projectId), project]
  }

  /** Drops projects the backend marks as deleted or inactive. */
  static filterAccessible(projects: IConfig['availableProjects']): IConfig['availableProjects'] {
    return projects.filter((project) => project.deleted !== true && project.isActive !== false)
  }

  static toSaved(projects: IConfig['availableProjects']): IProjectConfig[] {
    return projects.map((project) => ({ projectId: project.id, projectName: project.name }))
  }

  static activeFrom(config: IConfig): IProjectConfig {
    return {
      projectId: config.projectId,
      projectName: config.projectName,
    }
  }

  /** Adds the active project to the saved list and marks it active. */
  static withActive(config: IConfig): IConfig {
    return {
      ...config,
      projects: ProjectConfig.upsert(config.projects, ProjectConfig.activeFrom(config)),
      activeProjectId: config.projectId,
    }
  }

  /** Keeps saved projects the user can still open; falls back to every accessible project when none remain. */
  static applyInit(prev: IConfig, msg: IInitMessage): IConfig {
    const availableProjects = ProjectConfig.filterAccessible(msg.availableProjects || [])
    const savedProjects = msg.projects?.filter((project) =>
      availableProjects.some((item) => item.id === project.projectId),
    )
    const activeProject =
      availableProjects.find((project) => project.id === (msg.activeProjectId || msg.projectId)) || availableProjects[0]

    return {
      ...prev,
      projectId: activeProject?.id || msg.projectId || prev.projectId,
      projectName: activeProject?.name || msg.projectName || '',
      activeProjectId: activeProject?.id || msg.activeProjectId || msg.projectId || '',
      projects: savedProjects?.length ? savedProjects : ProjectConfig.toSaved(availableProjects),
      session: msg.session === undefined ? prev.session : msg.session,
      availableProjects,
      capabilities: msg.capabilities === undefined ? prev.capabilities : msg.capabilities,
      organizations: msg.organizations ?? prev.organizations,
      organizationId: msg.organizationId ?? prev.organizationId,
    }
  }

  static applyProjects(prev: IConfig, msg: IAuthSuccessMessage | IProjectsSuccessMessage): IConfig {
    const projects = ProjectConfig.filterAccessible(msg.projects)
    const activeProject = projects.find((project) => project.id === msg.activeProjectId) || projects[0]

    return {
      ...prev,
      session: msg.type === 'auth-success' ? msg.session : prev.session,
      projectId: activeProject?.id || '',
      activeProjectId: activeProject?.id || '',
      projectName: activeProject?.name || '',
      projects: ProjectConfig.toSaved(projects),
      availableProjects: projects,
      capabilities: msg.capabilities || null,
      organizations: msg.organizations ?? prev.organizations,
      organizationId: msg.organizationId ?? prev.organizationId,
    }
  }

  /** Stores the name the backend returned for the active project, in the config and in the saved list. */
  static renameActive(prev: IConfig, projectName: string | undefined): IConfig {
    const project = {
      projectId: prev.projectId,
      projectName: projectName || prev.projectName,
    }

    return {
      ...prev,
      projectName: project.projectName,
      projects: ProjectConfig.upsert(prev.projects, project),
    }
  }

  /** Returns `null` when the project is not in the saved list. */
  static select(config: IConfig, projectId: string): IConfig | null {
    const project = config.projects.find((item) => item.projectId === projectId)
    if (!project) return null

    return {
      ...config,
      ...project,
      projectName: project.projectName,
      activeProjectId: project.projectId,
    }
  }

  /** Removes a saved project and activates the first remaining one; capabilities are kept only if they belong to it. */
  static remove(config: IConfig, projectId: string): IConfig {
    const projects = config.projects.filter((project) => project.projectId !== projectId)
    const nextProject = projects[0]

    return {
      projectId: nextProject?.projectId || '',
      projectName: nextProject?.projectName || '',
      activeProjectId: nextProject?.projectId || '',
      projects,
      session: config.session,
      availableProjects: config.availableProjects.filter((project) => project.id !== projectId),
      capabilities: config.capabilities?.projectId === nextProject?.projectId ? config.capabilities : null,
    }
  }

  static endSession(prev: IConfig): IConfig {
    return { ...prev, session: null, availableProjects: [], capabilities: null }
  }
}
