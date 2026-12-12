/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ApiError, ReauthRequiredError, SIGN_IN_REQUIRED_MESSAGE } from '@/api'
import { CURRENT } from '@/i18n/i18n'
import { ActionGate, type GatedAction } from '@/shared'
import type { IOrganizationSummary, IPluginCapabilities, IProjectConfig, IProjectSummary } from '@/types'
import { FileLink } from '../../figma'
import { HostErrorReporter } from '../errors/host-error.reporter'
import type { HostContext } from '../host.context'
import { uiMessenger } from '../messengers'

/**
 * Loads organizations/projects/capabilities and enforces ActionGate before mutating actions.
 */
export class ProjectService {
  constructor(private readonly ctx: HostContext) {}

  /**
   * Organizations the user belongs to, for the picker in Settings. Best effort: without the list the
   * plugin stays in the organization the session was authorized for.
   */
  async fetchOrganizations(): Promise<IOrganizationSummary[]> {
    try {
      const organizations = await this.ctx.api.request<Array<{ id?: unknown; name?: unknown }>>('/organizations')
      return (Array.isArray(organizations) ? organizations : [])
        .filter(
          (org): org is { id: string; name: string } => typeof org?.id === 'string' && typeof org?.name === 'string',
        )
        .map((org) => ({ id: org.id, name: org.name }))
    } catch (error) {
      if (ReauthRequiredError.is(error)) throw error
      console.warn('[UISqueezy] Organizations not loaded:', HostErrorReporter.message(error))
      return this.ctx.storedConfig?.organizations || []
    }
  }

  /** Fresh capabilities of a project; the UI gets them too so its buttons follow role changes. */
  async refreshCapabilities(projectId: string): Promise<IPluginCapabilities> {
    const capabilities = await this.ctx.api.request<IPluginCapabilities>(`/plugin/projects/${projectId}/capabilities`)
    if (
      this.ctx.storedConfig &&
      (this.ctx.storedConfig.activeProjectId || this.ctx.storedConfig.projectId) === projectId
    ) {
      await this.ctx.persistConfig({ ...this.ctx.storedConfig, capabilities })
    }
    uiMessenger.send({ type: 'capabilities-success', capabilities })
    return capabilities
  }

  /**
   * Checked on the main thread right before an action writes anything (Figma variables or
   * UISqueezy tokens): the role may have changed since the UI loaded its capabilities.
   */
  async assertActionAllowed(projectId: string, action: GatedAction): Promise<IPluginCapabilities> {
    if (!this.ctx.storedConfig?.session) throw new Error(SIGN_IN_REQUIRED_MESSAGE)
    const capabilities = await this.refreshCapabilities(projectId)
    const gate = ActionGate.forAction(capabilities, action)
    if (!gate.allowed) throw new Error(gate.message ?? CURRENT.t('messages.gate.notAllowed'))
    return capabilities
  }

  /** A 403 usually means the role changed: reload capabilities and explain with the gate message. */
  async explainForbidden(err: unknown, projectId: string, action: GatedAction): Promise<unknown> {
    if (!ApiError.is(err) || err.status !== 403 || !this.ctx.storedConfig?.session) return err
    try {
      const gate = ActionGate.forAction(await this.refreshCapabilities(projectId), action)
      if (!gate.allowed && gate.message) return new Error(gate.message)
    } catch {}
    return err
  }

  /**
   * The backend silently falls back to the active organization for one the user is not in, so the
   * picked organization is kept only while it is in the user's list.
   *
   * The active project is the one this file is linked to (`preferredProjectId` links it: the user
   * picked it, or pulled or synced with it). A file that is not linked has no active project, so
   * it shows its own tokens.
   */
  async fetchProjectsAndCapabilities(preferredProjectId?: string) {
    const organizations = await this.fetchOrganizations()
    const pickedOrganization = this.ctx.storedConfig?.organizationId
    if (pickedOrganization && !organizations.some((org) => org.id === pickedOrganization)) {
      this.ctx.storedConfig = { ...(this.ctx.storedConfig || this.ctx.emptyConfig()), organizationId: '' }
    }
    const organizationId =
      this.ctx.storedConfig?.organizationId || this.ctx.storedConfig?.session?.user?.organizationId || ''

    const fetchedProjects = await this.ctx.api.request<IProjectSummary[]>('/plugin/projects')
    const projects = ProjectService.filterAccessibleProjects(fetchedProjects)
    console.log('[UISqueezy] Accessible projects loaded:', {
      fetched: fetchedProjects.length,
      visible: projects.length,
    })
    const linkedId = preferredProjectId || (await this.fileProjectId())
    const activeProject = linkedId ? projects.find((project) => project.id === linkedId) : undefined
    if (activeProject) FileLink.write(activeProject.id)

    let capabilities: IPluginCapabilities | null = null
    if (activeProject?.id) {
      capabilities = await this.ctx.api.request<IPluginCapabilities>(
        `/plugin/projects/${activeProject.id}/capabilities`,
      )
    }

    const savedProjects = ProjectService.toSavedProjects(projects)

    await this.ctx.persistConfig({
      ...(this.ctx.storedConfig || this.ctx.emptyConfig()),
      projectId: activeProject?.id || '',
      projectName: activeProject?.name || '',
      activeProjectId: activeProject?.id || '',
      projects: savedProjects,
      availableProjects: projects,
      lastProjectId: activeProject?.id || this.lastProjectId(),
      capabilities,
      organizations,
    })

    uiMessenger.send({
      type: 'projects-success',
      projects,
      activeProjectId: activeProject?.id,
      capabilities,
      organizations,
      organizationId,
    })

    return { projects, activeProject, capabilities, organizations, organizationId }
  }

  /**
   * The project this file is linked to; a file synced before links were kept per file is linked
   * to the project it was synced with. Empty for a file that was never linked.
   */
  private async fileProjectId(): Promise<string> {
    const linked = FileLink.read()
    if (linked) return linked
    const collections = await figma.variables.getLocalVariableCollectionsAsync().catch(() => [])
    return FileLink.earlierProject(collections, this.lastProjectId()) ?? ''
  }

  /** Before `lastProjectId` was stored, the global project was the last one. */
  private lastProjectId(): string {
    const stored = this.ctx.storedConfig
    return stored?.lastProjectId ?? (stored?.activeProjectId || stored?.projectId || '')
  }

  /**
   * A new, empty design tokens project for the open file (`POST /plugin/projects`; plan limit and
   * credit as on the web), then the file is linked to it. Its tokens come with the first pull.
   */
  async createProject(name: string): Promise<void> {
    try {
      if (!this.ctx.storedConfig?.session) throw new Error(SIGN_IN_REQUIRED_MESSAGE)
      const project = await this.ctx.api.request<IProjectSummary>('/plugin/projects', {
        method: 'POST',
        body: { name },
      })
      FileLink.write(project.id)
      await this.fetchProjectsAndCapabilities(project.id)
      uiMessenger.send({ type: 'create-project-success', projectId: project.id, projectName: project.name })
    } catch (err: unknown) {
      uiMessenger.send({ type: 'create-project-error', message: HostErrorReporter.message(err) })
    }
  }

  private static filterAccessibleProjects(projects: IProjectSummary[]): IProjectSummary[] {
    return projects.filter((project) => project.deleted !== true && project.isActive !== false)
  }

  private static toSavedProjects(projects: IProjectSummary[]): IProjectConfig[] {
    return projects.map((project) => ({
      projectId: project.id,
      projectName: project.name,
    }))
  }
}
