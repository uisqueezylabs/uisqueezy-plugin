/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { DeviceLoginFlow, type ReauthRequiredError } from '@/api'
import { CURRENT } from '@/i18n/i18n'
import { env } from '../../env'
import { configStore } from '../../storage'
import type { HostContext } from '../host.context'
import { uiMessenger } from '../messengers'
import type { ProjectService } from './project.service'

/**
 * Device login, logout side effects, and session-ended handling for the host.
 */
export class AuthService {
  constructor(
    private readonly ctx: HostContext,
    private readonly projects: ProjectService,
  ) {}

  /** The tokens are handed out only once, so they are stored before anything else can fail. */
  async startPluginLogin(): Promise<void> {
    const attempt = this.ctx.bumpLoginAttempt()
    const isCurrent = () => attempt === this.ctx.loginAttempt

    const result = await new DeviceLoginFlow({
      baseUrl: `${env.apiBaseUrl}/api/v1`,
      openUrl: (url) => figma.openExternal(url),
      onProgress: (message) => {
        if (isCurrent()) uiMessenger.send({ type: 'auth-progress', message })
      },
      isCancelled: () => !isCurrent(),
    }).run()

    if (result.status === 'cancelled') return
    if (result.status !== 'authorized') {
      uiMessenger.send({ type: 'auth-expired', message: result.message })
      return
    }

    await configStore.saveSession(result.session)
    this.ctx.storedConfig = { ...(this.ctx.storedConfig || this.ctx.emptyConfig()), session: result.session }

    const { projects, activeProject, capabilities, organizations, organizationId } =
      await this.projects.fetchProjectsAndCapabilities()
    uiMessenger.send({
      type: 'auth-success',
      session: result.session,
      projects,
      activeProjectId: activeProject?.id,
      capabilities,
      organizations,
      organizationId,
    })
    figma.notify(CURRENT.t('messages.host.connected'), { timeout: 1800 })
  }

  /** The API client cleared the tokens: drop the signed-in state and send the UI to sign in. */
  async handleSessionEnded(error: ReauthRequiredError): Promise<void> {
    this.ctx.clearPendingPush()
    if (this.ctx.storedConfig?.session) {
      await this.ctx.persistConfig({
        ...this.ctx.storedConfig,
        session: null,
        availableProjects: [],
        capabilities: null,
      })
    }
    uiMessenger.send({ type: 'session-ended', message: error.message })
  }

  async logout(): Promise<void> {
    this.ctx.bumpLoginAttempt()
    this.ctx.clearPendingPush()
    await this.ctx.api.logout()
    await this.ctx.persistConfig({
      projectId: this.ctx.storedConfig?.projectId || '',
      projectName: '',
      activeProjectId: '',
      projects: [],
      session: null,
      availableProjects: [],
      capabilities: null,
    })
    uiMessenger.send({
      type: 'init',
      projectId: '',
      projectName: '',
      activeProjectId: '',
      projects: [],
      session: null,
      availableProjects: [],
      capabilities: null,
    })
  }

  async disconnect(): Promise<void> {
    this.ctx.bumpLoginAttempt()
    this.ctx.clearPendingPush()
    if (this.ctx.storedConfig?.session) await this.ctx.api.logout()
    await configStore.clearSession().catch(() => undefined)
    await configStore.clearConfig()
    this.ctx.storedConfig = null
  }
}
