/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IBatchResponse } from '@contract/v3'
import { ApiError } from '@/api'
import { CURRENT } from '@/i18n/i18n'
import type { GatedAction } from '@/shared'
import { NEW_TOKEN_REF, ProjectTokenBatch } from '@/shared/design-tokens/project-token.batch'
import type { ITokenDraft } from '@/types'
import { HostErrorReporter } from '../errors/host-error.reporter'
import type { HostContext } from '../host.context'
import { uiMessenger } from '../messengers'
import type { ProjectService } from './project.service'

/** UISqueezy design tokens error codes the editor explains in the user's language. */
const EXPLAINED = new Set([
  'TOKEN_REFERENCED',
  'NAME_TAKEN',
  'NAME_INVALID',
  'TYPE_MISMATCH',
  'ALIAS_CYCLE',
  'VALUE_INVALID',
  'LIMIT_EXCEEDED',
  'NOT_FOUND',
])

/**
 * Creates, edits and deletes tokens of the linked UISqueezy project (signed in), like the client.
 * Each save is one atomic batch, so one credit charge. Figma changes on the next sync.
 */
export class ProjectTokenWriter {
  constructor(
    private readonly ctx: HostContext,
    private readonly projects: ProjectService,
  ) {}

  async save(requestId: string, projectId: string, draft: ITokenDraft): Promise<void> {
    const action: GatedAction = draft.variableId ? 'tokenUpdate' : 'tokenCreate'
    try {
      await this.projects.assertActionAllowed(projectId, action)
      const response = await this.ctx.api.request<IBatchResponse | undefined>(
        `/tokens/${encodeURIComponent(projectId)}/variables/batch`,
        { method: 'POST', body: ProjectTokenBatch.save(draft) },
      )
      const variableId = draft.variableId ?? response?.refs?.[NEW_TOKEN_REF] ?? response?.variables?.[0]?.id
      await this.finish(projectId, draft.variableId ? 'designTokens.editor.saved' : 'designTokens.editor.created')
      uiMessenger.send({ type: 'token-write-done', requestId, ...(variableId ? { variableId } : {}) })
    } catch (err: unknown) {
      await this.fail(requestId, projectId, action, err)
    }
  }

  async remove(requestId: string, projectId: string, variableId: string, detachReference = false): Promise<void> {
    const action: GatedAction = 'tokenDelete'
    try {
      await this.projects.assertActionAllowed(projectId, action)
      const query = detachReference ? '?detachReference=true' : ''
      await this.ctx.api.request<undefined>(
        `/tokens/${encodeURIComponent(projectId)}/variables/${encodeURIComponent(variableId)}${query}`,
        { method: 'DELETE' },
      )
      await this.finish(projectId, 'designTokens.editor.deleted')
      uiMessenger.send({ type: 'token-write-done', requestId })
    } catch (err: unknown) {
      await this.fail(requestId, projectId, action, err)
    }
  }

  /** Error text in the user's language: known design tokens codes, then the gate, then the API message. */
  static message(err: unknown): string | null {
    if (!ApiError.is(err) || !err.code || !EXPLAINED.has(err.code)) return null
    return CURRENT.t(`messages.projectToken.${err.code}` as Parameters<typeof CURRENT.t>[0])
  }

  /** Credits changed: the UI gets fresh capabilities. */
  private async finish(projectId: string, notice: Parameters<typeof CURRENT.t>[0]): Promise<void> {
    figma.notify(CURRENT.t(notice), { timeout: 2500 })
    await this.projects.fetchProjectsAndCapabilities(projectId).catch(() => undefined)
  }

  private async fail(requestId: string, projectId: string, action: GatedAction, err: unknown): Promise<void> {
    const explained = ProjectTokenWriter.message(err)
    const message = explained ?? HostErrorReporter.message(await this.projects.explainForbidden(err, projectId, action))
    uiMessenger.send({
      type: 'token-write-error',
      requestId,
      message,
      ...(ApiError.is(err) && err.code ? { code: err.code } : {}),
    })
  }
}
