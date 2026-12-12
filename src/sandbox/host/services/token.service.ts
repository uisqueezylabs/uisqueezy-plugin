/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT } from '@/i18n/i18n'
import { DesignTokensViewMapper, FIGMA_FILE_SOURCE_ID } from '@/shared'
import type {
  IFigmaVariableCollectionDetail,
  IFigmaVariableCollectionSummary,
  ITokenResponse,
  PartialTokenResponse,
  TokenModule,
} from '@/types'
import { FileIdentity } from '../../figma/file-identity'
import { FigmaPullSourceV3, PullCollectorV3 } from '../../pull'
import { PushServiceV3, SyncDiff } from '../../push'
import { HostErrorReporter } from '../errors/host-error.reporter'
import type { HostContext } from '../host.context'
import { uiMessenger } from '../messengers'

/**
 * Loads token modules and Figma collection summaries/details from UISqueezy.
 */
export class TokenService {
  constructor(private readonly ctx: HostContext) {}

  async fetchTokenModule(projectId: string, module: TokenModule): Promise<PartialTokenResponse> {
    return this.ctx.api.request<PartialTokenResponse>(`/plugin/tokens/${projectId}/${module}`)
  }

  async fetchAllTokens(projectId: string): Promise<ITokenResponse> {
    return this.ctx.api.request<ITokenResponse>(`/plugin/tokens/${projectId}`)
  }

  async fetchFigmaCollections(projectId: string): Promise<IFigmaVariableCollectionSummary[]> {
    if (!this.ctx.storedConfig?.session) {
      throw new Error(CURRENT.t('messages.host.signInCollections'))
    }
    return this.ctx.api.request<IFigmaVariableCollectionSummary[]>(`/plugin/collections/${projectId}`)
  }

  async fetchFigmaCollectionDetail(projectId: string, collectionId: string): Promise<IFigmaVariableCollectionDetail> {
    if (!this.ctx.storedConfig?.session) {
      throw new Error(CURRENT.t('messages.host.signInCollections'))
    }
    return this.ctx.api.request<IFigmaVariableCollectionDetail>(`/plugin/collections/${projectId}/${collectionId}`)
  }

  async handleFetchModule(projectId: string, module: TokenModule): Promise<void> {
    try {
      const tokens = await this.fetchTokenModule(projectId, module)
      if (tokens.projectName) {
        const projects = this.ctx.upsertProject(this.ctx.storedConfig?.projects, {
          projectId,
          projectName: tokens.projectName,
        })
        await this.ctx.persistConfig({
          ...(this.ctx.storedConfig || this.ctx.emptyConfig()),
          projectId,
          projectName: tokens.projectName,
          activeProjectId: this.ctx.storedConfig?.activeProjectId || projectId,
          projects,
        })
      }
      uiMessenger.send({ type: 'module-success', module, projectId, tokens })
    } catch (err: unknown) {
      uiMessenger.send({
        type: 'module-error',
        module,
        projectId,
        message: HostErrorReporter.message(err),
      })
    }
  }

  /** Design tokens of a migrated project, read from the push manifest v3 (free, no Figma change). */
  async handleFetchDesignTokens(projectId: string): Promise<void> {
    try {
      if (!this.ctx.storedConfig?.session) throw new Error(CURRENT.t('messages.host.signInTokens'))
      const manifest = await PushServiceV3.fetchManifest(projectId, FileIdentity.ensure(), this.ctx.pushTransport)
      uiMessenger.send({
        type: 'design-tokens-success',
        projectId,
        view: DesignTokensViewMapper.fromManifest(manifest),
      })
    } catch (err: unknown) {
      uiMessenger.send({ type: 'design-tokens-error', projectId, message: HostErrorReporter.message(err) })
    }
  }

  /**
   * How the open file and its linked project differ: the push manifest v3 (free) against the
   * file read in place. Nothing is written to the file or to UISqueezy.
   */
  async handleFetchSyncDiff(projectId: string): Promise<void> {
    try {
      if (!this.ctx.storedConfig?.session) throw new Error(CURRENT.t('messages.host.signInTokens'))
      const uisqueezyFileId = FileIdentity.ensure()
      const manifest = await PushServiceV3.fetchManifest(projectId, uisqueezyFileId, this.ctx.pushTransport)
      const payload = await PullCollectorV3.collect(await FigmaPullSourceV3.load(), {
        uisqueezyFileId,
        fileName: figma.root.name,
      })
      uiMessenger.send({ type: 'sync-diff-success', projectId, diff: SyncDiff.compare(manifest, payload) })
    } catch (err: unknown) {
      uiMessenger.send({ type: 'sync-diff-error', projectId, message: HostErrorReporter.message(err) })
    }
  }

  /** Design tokens read from the open Figma file: no sign-in, no network, nothing written. */
  async handleFetchLocalDesignTokens(): Promise<void> {
    try {
      const source = await FigmaPullSourceV3.load()
      const payload = await PullCollectorV3.collect(source, {
        uisqueezyFileId: FileIdentity.read() ?? '',
        fileName: figma.root.name,
      })
      uiMessenger.send({
        type: 'design-tokens-success',
        projectId: FIGMA_FILE_SOURCE_ID,
        view: DesignTokensViewMapper.fromPull(payload),
      })
    } catch (err: unknown) {
      uiMessenger.send({
        type: 'design-tokens-error',
        projectId: FIGMA_FILE_SOURCE_ID,
        message: HostErrorReporter.message(err),
      })
    }
  }

  /** Gives this file a new UISqueezy file id, so the next push writes it as a new file. */
  renewFileIdentity(): void {
    FileIdentity.renew()
    figma.notify(CURRENT.t('messages.host.fileRenewed'), { timeout: 3500 })
  }

  async handleFetchCollections(projectId: string): Promise<void> {
    try {
      const collections = await this.fetchFigmaCollections(projectId)
      uiMessenger.send({ type: 'collections-success', projectId, collections })
    } catch (err: unknown) {
      uiMessenger.send({
        type: 'collections-error',
        projectId,
        message: HostErrorReporter.message(err),
      })
    }
  }

  async handleFetchCollectionDetail(projectId: string, collectionId: string): Promise<void> {
    try {
      const collection = await this.fetchFigmaCollectionDetail(projectId, collectionId)
      uiMessenger.send({
        type: 'collection-detail-success',
        projectId,
        collectionId,
        collection,
      })
    } catch (err: unknown) {
      uiMessenger.send({
        type: 'collections-error',
        projectId,
        collectionId,
        message: HostErrorReporter.message(err),
      })
    }
  }
}
