/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { i18n } from '@/i18n/i18n'
import type { PluginMessage } from '@/types'
import { DevModeHost } from '../../dev'
import { FileLink } from '../../figma'
import { HostErrorReporter } from '../errors/host-error.reporter'
import type { HostContext } from '../host.context'
import type { AuthService } from '../services/auth.service'
import type { ExportService } from '../services/export.service'
import { LocalTokenWriter } from '../services/local-token.writer'
import type { ProjectService } from '../services/project.service'
import { ProjectTokenWriter } from '../services/project-token.writer'
import type { PullCoordinator } from '../services/pull.coordinator'
import type { PushCoordinator } from '../services/push.coordinator'
import type { TokenService } from '../services/token.service'
import { localeStore } from '../stores/locale.store'
import { uiSizeStore } from '../stores/ui-size.store'

/**
 * Dispatches UI → sandbox plugin messages to the matching host service.
 */
export class PluginMessageRouter {
  constructor(
    private readonly ctx: HostContext,
    private readonly auth: AuthService,
    private readonly projects: ProjectService,
    private readonly tokens: TokenService,
    private readonly pull: PullCoordinator,
    private readonly push: PushCoordinator,
    private readonly exports: ExportService,
  ) {
    this.projectTokens = new ProjectTokenWriter(ctx, projects)
  }

  private readonly projectTokens: ProjectTokenWriter

  async handle(msg: PluginMessage): Promise<void> {
    if (msg.type === 'resize-ui') {
      const size = uiSizeStore.normalize({ width: msg.width, height: msg.height })
      figma.ui.resize(size.width, size.height)
      if (msg.persist) await uiSizeStore.save(size)
      return
    }

    if (msg.type === 'set-locale') {
      await i18n.changeLanguage(msg.locale)
      if (msg.persist !== false) await localeStore.save(msg.locale)
      return
    }

    if (msg.type === 'cancel') {
      figma.closePlugin()
      return
    }

    if (msg.type === 'copy') {
      figma.notify(`${msg.text} copied`, { timeout: 1500 })
      return
    }

    if (msg.type === 'start-plugin-login') {
      try {
        await this.auth.startPluginLogin()
      } catch (err: unknown) {
        HostErrorReporter.report(err)
      }
      return
    }

    if (msg.type === 'plugin-logout') {
      await this.auth.logout()
      return
    }

    if (msg.type === 'select-organization') {
      if (!this.ctx.storedConfig?.session) return
      if (!this.ctx.storedConfig.organizations?.some((org) => org.id === msg.organizationId)) return
      this.ctx.clearPendingPush()
      await this.ctx.persistConfig({ ...this.ctx.storedConfig, organizationId: msg.organizationId })
      try {
        await this.projects.fetchProjectsAndCapabilities()
      } catch (err) {
        HostErrorReporter.report(err)
      }
      return
    }

    if (msg.type === 'save-config') {
      if (this.ctx.pendingPush?.context.projectId !== msg.projectId) this.ctx.clearPendingPush()
      const project = this.ctx.storedConfig?.availableProjects?.find((item) => item.id === msg.projectId)
      const projects = msg.projects || this.ctx.storedConfig?.projects || []

      await this.ctx.persistConfig({
        ...(this.ctx.storedConfig || this.ctx.emptyConfig()),
        projectId: msg.projectId,
        projectName: msg.projectName || project?.name || '',
        activeProjectId: msg.activeProjectId || msg.projectId,
        projects,
      })

      if (!msg.projectId) FileLink.clear()
      if (this.ctx.storedConfig?.session && msg.projectId) {
        await this.projects.fetchProjectsAndCapabilities(msg.projectId).catch((err) => HostErrorReporter.report(err))
      }
      return
    }

    if (msg.type === 'create-project') {
      await this.projects.createProject(msg.name.trim())
      return
    }

    if (msg.type === 'disconnect') {
      await this.auth.disconnect()
      return
    }

    if (msg.type === 'pull') {
      await this.pull.run(msg.projectId)
      return
    }

    if (msg.type === 'fetch-collections') {
      await this.tokens.handleFetchCollections(msg.projectId)
      return
    }

    if (msg.type === 'fetch-collection-detail') {
      await this.tokens.handleFetchCollectionDetail(msg.projectId, msg.collectionId)
      return
    }

    if (msg.type === 'fetch-export-modes') {
      await this.exports.handleFetchModes(msg.projectId)
      return
    }

    if (msg.type === 'run-export') {
      await this.exports.handleExport(msg.projectId, msg.requestId, msg.options)
      return
    }

    if (msg.type === 'run-export-bundle') {
      await this.exports.handleExportBundle(msg.projectId, msg.requestId, msg.options, msg.formats)
      return
    }

    if (msg.type === 'fetch-sync-diff') {
      await this.tokens.handleFetchSyncDiff(msg.projectId)
      return
    }

    if (msg.type === 'fetch-local-export') {
      await this.exports.handleFetchLocal(msg.requestId, msg.purpose, msg.formats)
      return
    }

    if (msg.type === 'fetch-design-tokens') {
      if (msg.source === 'figma') await this.tokens.handleFetchLocalDesignTokens()
      else await this.tokens.handleFetchDesignTokens(msg.projectId)
      return
    }

    if (msg.type === 'save-token') {
      if (msg.projectId) await this.projectTokens.save(msg.requestId, msg.projectId, msg.draft)
      else await LocalTokenWriter.save(msg.requestId, msg.draft)
      return
    }

    if (msg.type === 'delete-token') {
      if (msg.projectId) {
        await this.projectTokens.remove(msg.requestId, msg.projectId, msg.variableId, msg.detachReference)
      } else await LocalTokenWriter.remove(msg.requestId, msg.variableId)
      return
    }

    if (msg.type === 'fetch-dev-names') {
      await DevModeHost.sendNames()
      return
    }

    if (msg.type === 'renew-file-identity') {
      this.tokens.renewFileIdentity()
      return
    }

    if (msg.type === 'fetch-module') {
      await this.tokens.handleFetchModule(msg.projectId, msg.module)
      return
    }

    if (msg.type === 'push-cancel') {
      this.push.cancelReview()
      return
    }

    if (msg.type === 'push-apply') {
      await this.push.applyReview(msg.projectId, msg.decisions)
      return
    }

    if (msg.type === 'sync') {
      await this.push.beginSync(msg)
    }
  }
}
