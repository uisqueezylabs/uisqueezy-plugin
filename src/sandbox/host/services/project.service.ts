/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ApiError, ReauthRequiredError, SIGN_IN_REQUIRED_MESSAGE } from '@/api'
import { ActionGate, DESIGN_TOKENS_SYNC_UNAVAILABLE_MESSAGE, type GatedAction, TokenModelRoute } from '@/shared'
import type { IOrganizationSummary, IPluginCapabilities, IProjectConfig, IProjectSummary } from '@/types'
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
    if (!gate.allowed) throw new Error(gate.message ?? 'This action is not allowed in this project.')
    return capabilities
  }

  /** Until the v3 sync ships, a project on the design tokens model cannot sync with Figma. */
  static assertLegacySync(capabilities: IPluginCapabilities): void {
    if (TokenModelRoute.syncVersion(capabilities) === 3) throw new Error(DESIGN_TOKENS_SYNC_UNAVAILABLE_MESSAGE)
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
    const legacyProjectId = this.ctx.storedConfig?.projectId || this.ctx.storedConfig?.activeProjectId || ''
    const activeProject =
      projects.find((project) => project.id === preferredProjectId) ||
      projects.find((project) => project.id === this.ctx.storedConfig?.activeProjectId) ||
      projects.find((project) => project.id === legacyProjectId) ||
      projects[0]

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
