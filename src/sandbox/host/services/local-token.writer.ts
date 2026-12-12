/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT } from '@/i18n/i18n'
import { ColorFormat } from '@/shared/export/renderers/color.format'
import type { ITokenDraft, TokenDraftValue } from '@/types'
import { HostErrorReporter } from '../errors/host-error.reporter'
import { uiMessenger } from '../messengers'

/**
 * Creates, edits and deletes variables in the open Figma file for the local (signed-out) token
 * editor. Each save or delete is one undo step in Figma.
 */
export class LocalTokenWriter {
  static async save(requestId: string, draft: ITokenDraft): Promise<void> {
    try {
      const variable = await LocalTokenWriter.write(draft)
      figma.commitUndo()
      figma.notify(CURRENT.t(draft.variableId ? 'designTokens.editor.saved' : 'designTokens.editor.created'), {
        timeout: 2500,
      })
      uiMessenger.send({ type: 'token-write-done', requestId, variableId: variable.id })
    } catch (err: unknown) {
      uiMessenger.send({ type: 'token-write-error', requestId, message: HostErrorReporter.message(err) })
    }
  }

  static async remove(requestId: string, variableId: string): Promise<void> {
    try {
      const variable = await figma.variables.getVariableByIdAsync(variableId)
      if (!variable) throw new Error(CURRENT.t('messages.localToken.missing'))
      variable.remove()
      figma.commitUndo()
      figma.notify(CURRENT.t('designTokens.editor.deleted'), { timeout: 2500 })
      uiMessenger.send({ type: 'token-write-done', requestId })
    } catch (err: unknown) {
      uiMessenger.send({ type: 'token-write-error', requestId, message: HostErrorReporter.message(err) })
    }
  }

  static async write(draft: ITokenDraft): Promise<Variable> {
    const name = draft.name.trim()
    let variable: Variable | null
    if (draft.variableId) {
      variable = await figma.variables.getVariableByIdAsync(draft.variableId)
      if (!variable) throw new Error(CURRENT.t('messages.localToken.missing'))
      if (variable.name !== name) variable.name = name
    } else {
      const collection = await figma.variables.getVariableCollectionByIdAsync(draft.collectionId)
      if (!collection) throw new Error(CURRENT.t('messages.localToken.collectionMissing'))
      variable = figma.variables.createVariable(name, collection, draft.type)
      if (draft.scopes && draft.type !== 'BOOLEAN') variable.scopes = draft.scopes as VariableScope[]
    }
    const description = draft.description.trim()
    if (variable.description !== description) variable.description = description
    for (const [modeId, value] of Object.entries(draft.values)) {
      variable.setValueForMode(modeId, await LocalTokenWriter.figmaValue(value))
    }
    return variable
  }

  /** The editor value as Figma stores it. */
  static async figmaValue(value: TokenDraftValue): Promise<VariableValue> {
    if (value.kind === 'alias') {
      const target = await figma.variables.getVariableByIdAsync(value.variableId)
      if (!target) throw new Error(CURRENT.t('messages.localToken.aliasMissing'))
      return figma.variables.createVariableAlias(target)
    }
    if (value.kind === 'color') {
      const color = ColorFormat.parse(value.text)
      if (!color) throw new Error(CURRENT.t('messages.localToken.color', { value: value.text }))
      return { r: color.r, g: color.g, b: color.b, a: color.a }
    }
    if (value.kind === 'number') return Number(value.text.trim())
    if (value.kind === 'boolean') return value.value
    return value.text
  }
}
