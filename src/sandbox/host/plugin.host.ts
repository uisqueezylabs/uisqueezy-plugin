/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { CURRENT, i18n } from '@/i18n/i18n'
import type { PluginMessage } from '@/types'
import { DevModeHost } from '../dev'
import { env } from '../env'
import { FileLink } from '../figma'
import { configStore } from '../storage'
import { HostErrorReporter } from './errors/host-error.reporter'
import { HostContext } from './host.context'
import { uiMessenger } from './messengers'
import { PluginMessageRouter } from './routers/plugin-message.router'
import { AuthService } from './services/auth.service'
import { ExportService } from './services/export.service'
import { ProjectService } from './services/project.service'
import { PullCoordinator } from './services/pull.coordinator'
import { PushCoordinator } from './services/push.coordinator'
import { TokenService } from './services/token.service'
import { localeStore } from './stores/locale.store'
import { uiSizeStore } from './stores/ui-size.store'

declare const __html__: string

/**
 * Figma sandbox host: boots the UI and wires message routing to domain services.
 */
export class PluginHost {
  private static get LEGACY_KEY_REMOVED_NOTICE(): string {
    return CURRENT.t('messages.host.legacyKeyRemoved')
  }

  private readonly ctx: HostContext
  private readonly projects: ProjectService
  private readonly auth: AuthService
  private readonly tokens: TokenService
  private readonly push: PushCoordinator
  private readonly pull: PullCoordinator
  private readonly router: PluginMessageRouter

  constructor() {
    this.ctx = new HostContext((error) => void this.auth.handleSessionEnded(error))
    this.projects = new ProjectService(this.ctx)
    this.auth = new AuthService(this.ctx, this.projects)
    this.tokens = new TokenService(this.ctx)
    this.push = new PushCoordinator(this.ctx, this.projects, this.tokens)
    this.pull = new PullCoordinator(this.ctx, this.projects, this.push)
    this.router = new PluginMessageRouter(
      this.ctx,
      this.auth,
      this.projects,
      this.tokens,
      this.pull,
      this.push,
      new ExportService(this.ctx),
    )
  }

  /**
   * Shows the UI, loads config, and wires `figma.ui.onmessage`. The UI starts asking (for example
   * for the open file's tokens) as soon as it is shown, while init may still wait for the network:
   * messages are listened to from the start and handled once init is done, so none is lost.
   */
  async start(): Promise<void> {
    if (DevModeHost.isCodegen()) {
      const locale = await localeStore.load()
      if (locale) await i18n.changeLanguage(locale)
      DevModeHost.startCodegen()
      return
    }
    const dev = DevModeHost.isDev()
    await this.showUi()
    const ready = this.init().catch((err) => HostErrorReporter.report(err))
    figma.ui.onmessage = (msg: PluginMessage) => {
      if (dev && DevModeHost.blocks(msg)) return
      if (PluginHost.needsNoInit(msg)) void this.router.handle(msg)
      else void ready.then(() => this.router.handle(msg))
    }
    await ready
    if (dev) DevModeHost.watchSelection()
  }

  /**
   * Messages that only read the open file or move the window: handled right away. Init may wait for
   * the network for a long time (signed in, API slow or down), and reading the file needs none of it.
   */
  static needsNoInit(msg: PluginMessage): boolean {
    return (
      (msg.type === 'fetch-design-tokens' && msg.source === 'figma') ||
      msg.type === 'fetch-dev-names' ||
      ((msg.type === 'save-token' || msg.type === 'delete-token') && !msg.projectId) ||
      msg.type === 'resize-ui' ||
      msg.type === 'copy'
    )
  }

  private async showUi(): Promise<void> {
    const uiSize = await uiSizeStore.load()
    figma.showUI(__html__, {
      width: uiSize.width,
      height: uiSize.height,
      title: env.pluginName,
      themeColors: true,
    })
  }

  private async init(): Promise<void> {
    const locale = await localeStore.load()
    if (locale) await i18n.changeLanguage(locale)
    if (DevModeHost.isDev()) {
      // Read only: the open file's tokens, no account, no project and no stored config changes
      uiMessenger.send({ type: 'init', projectId: '', session: null, locale, editor: 'dev' })
      return
    }
    const removedApiKey = await configStore.hasLegacyApiKey()
    this.ctx.storedConfig = await configStore.loadConfig()
    if (removedApiKey) await this.ctx.persistConfig(this.ctx.storedConfig || this.ctx.emptyConfig())

    let commandProjectId: string | undefined
    if (figma.command) {
      try {
        const data = JSON.parse(figma.command) as { projectId?: string; projectName?: string }
        if (data.projectId) {
          commandProjectId = data.projectId
          const projectName = data.projectName || this.ctx.storedConfig?.projectName || ''
          await this.ctx.persistConfig({
            ...(this.ctx.storedConfig || this.ctx.emptyConfig()),
            projectId: data.projectId,
            projectName,
            activeProjectId: data.projectId,
          })
        }
      } catch {}
    }

    if (this.ctx.storedConfig?.session) {
      try {
        await this.projects.fetchProjectsAndCapabilities(commandProjectId)
      } catch (err) {
        HostErrorReporter.report(err)
      }
    }
    // Projects could not be loaded: only the project this file is linked to counts
    const storedProjectId = this.ctx.storedConfig?.activeProjectId || this.ctx.storedConfig?.projectId || ''
    const projectId = storedProjectId && storedProjectId === FileLink.read() ? storedProjectId : ''
    void this.push.flushPendingAckFor(projectId)

    uiMessenger.send({
      type: 'init',
      projectId,
      projectName: projectId ? this.ctx.storedConfig?.projectName || '' : '',
      activeProjectId: projectId,
      projects: this.ctx.storedConfig?.projects || [],
      session: this.ctx.storedConfig?.session || null,
      availableProjects: this.ctx.storedConfig?.availableProjects || [],
      capabilities: this.ctx.storedConfig?.capabilities || null,
      organizations: this.ctx.storedConfig?.organizations || [],
      organizationId:
        this.ctx.storedConfig?.organizationId || this.ctx.storedConfig?.session?.user?.organizationId || '',
      locale,
      ...(removedApiKey && !this.ctx.storedConfig?.session ? { notice: PluginHost.LEGACY_KEY_REMOVED_NOTICE } : {}),
    })
  }
}
