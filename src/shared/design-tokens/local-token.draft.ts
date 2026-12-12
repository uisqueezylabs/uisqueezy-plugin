/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ITranslate } from '@/i18n/i18n'
import { ColorFormat } from '@/shared/export/renderers/color.format'
import type {
  DesignTokenValueView,
  DesignTokenVariableType,
  IDesignTokenCollectionView,
  IDesignTokensView,
  IDesignTokenVariableView,
  ILocalTokenDraft,
  LocalTokenErrors,
  LocalTokenValue,
} from '@/types'

const NUMBER = /^-?(\d+\.?\d*|\.\d+)$/

/** A token another token can point to. */
export interface ILocalAliasOption {
  variableId: string
  name: string
  collectionName: string
}

/** Builds, checks and compares the drafts the local token editor works on. */
export class LocalTokenDraft {
  /** Default value of a type, used for new tokens and for modes without a value. */
  static defaultValue(type: DesignTokenVariableType): LocalTokenValue {
    if (type === 'COLOR') return { kind: 'color', text: '#000000' }
    if (type === 'FLOAT') return { kind: 'number', text: '0' }
    if (type === 'BOOLEAN') return { kind: 'boolean', value: false }
    return { kind: 'string', text: '' }
  }

  static empty(collection: IDesignTokenCollectionView, type: DesignTokenVariableType = 'COLOR'): ILocalTokenDraft {
    return {
      collectionId: collection.id,
      name: '',
      type,
      description: '',
      values: Object.fromEntries(collection.modes.map((mode) => [mode.id, LocalTokenDraft.defaultValue(type)])),
    }
  }

  static fromView(variable: IDesignTokenVariableView, collection: IDesignTokenCollectionView): ILocalTokenDraft {
    return {
      variableId: variable.tokenId,
      collectionId: collection.id,
      name: variable.name,
      type: variable.type,
      description: variable.description,
      values: Object.fromEntries(
        collection.modes.map((mode) => [mode.id, LocalTokenDraft.fromValue(variable.values[mode.id], variable.type)]),
      ),
    }
  }

  static fromValue(value: DesignTokenValueView | undefined, type: DesignTokenVariableType): LocalTokenValue {
    if (!value || value.kind === 'empty') return LocalTokenDraft.defaultValue(type)
    if (value.kind === 'alias') {
      return value.broken ? LocalTokenDraft.defaultValue(type) : { kind: 'alias', variableId: value.aliasTokenId }
    }
    if (type === 'BOOLEAN') return { kind: 'boolean', value: value.text === 'true' }
    if (type === 'COLOR') return { kind: 'color', text: value.text }
    if (type === 'FLOAT') return { kind: 'number', text: value.text }
    return { kind: 'string', text: value.text }
  }

  /** Same draft with another type: own values reset to the type default, references dropped. */
  static withType(draft: ILocalTokenDraft, type: DesignTokenVariableType): ILocalTokenDraft {
    if (draft.type === type) return draft
    return {
      ...draft,
      type,
      values: Object.fromEntries(Object.keys(draft.values).map((id) => [id, LocalTokenDraft.defaultValue(type)])),
    }
  }

  /** Same draft in another collection: values keyed by that collection's modes. */
  static withCollection(draft: ILocalTokenDraft, collection: IDesignTokenCollectionView): ILocalTokenDraft {
    const first = Object.values(draft.values)[0]
    const value = first && first.kind !== 'alias' ? first : LocalTokenDraft.defaultValue(draft.type)
    return {
      ...draft,
      collectionId: collection.id,
      values: Object.fromEntries(collection.modes.map((mode) => [mode.id, value])),
    }
  }

  /** Tokens of the same type the draft may point to (never itself). */
  static aliasOptions(view: IDesignTokensView, draft: ILocalTokenDraft): ILocalAliasOption[] {
    const out: ILocalAliasOption[] = []
    for (const collection of view.collections) {
      for (const variable of collection.variables) {
        if (variable.type !== draft.type || variable.tokenId === draft.variableId) continue
        out.push({ variableId: variable.tokenId, name: variable.name, collectionName: collection.name })
      }
    }
    return out
  }

  /** Field errors, empty when the draft can be saved. Rules follow Figma: names with `/` groups, no `.`, `{` or `}`. */
  static validate(draft: ILocalTokenDraft, view: IDesignTokensView, i18n: ITranslate): LocalTokenErrors {
    const errors: LocalTokenErrors = {}
    const name = draft.name.trim()
    if (!name) errors.name = i18n.t('designTokens.editor.errors.nameEmpty')
    else if (/[.{}]/.test(name)) errors.name = i18n.t('designTokens.editor.errors.nameChars')
    else if (name.split('/').some((part) => !part.trim())) errors.name = i18n.t('designTokens.editor.errors.nameGroups')
    else {
      const collection = view.collections.find((item) => item.id === draft.collectionId)
      const taken = collection?.variables.some(
        (variable) => variable.tokenId !== draft.variableId && variable.name.toLowerCase() === name.toLowerCase(),
      )
      if (taken) errors.name = i18n.t('designTokens.editor.errors.nameTaken')
    }

    const ids = new Set(view.collections.flatMap((collection) => collection.variables.map((v) => v.tokenId)))
    for (const [modeId, value] of Object.entries(draft.values)) {
      const key = `value:${modeId}`
      if (value.kind === 'alias') {
        if (value.variableId === draft.variableId) errors[key] = i18n.t('designTokens.editor.errors.aliasSelf')
        else if (!ids.has(value.variableId)) errors[key] = i18n.t('designTokens.editor.errors.aliasMissing')
      } else if (value.kind === 'color' && !ColorFormat.parse(value.text)) {
        errors[key] = i18n.t('designTokens.editor.errors.color')
      } else if (value.kind === 'number' && !NUMBER.test(value.text.trim())) {
        errors[key] = i18n.t('designTokens.editor.errors.number')
      }
    }
    return errors
  }

  /** Whether an edit changes anything (a new token always does). */
  static changed(draft: ILocalTokenDraft, initial: ILocalTokenDraft): boolean {
    if (!draft.variableId) return true
    return JSON.stringify(LocalTokenDraft.normalize(draft)) !== JSON.stringify(LocalTokenDraft.normalize(initial))
  }

  /** The draft with trimmed name and description, as the sandbox writes it. */
  static normalize(draft: ILocalTokenDraft): ILocalTokenDraft {
    return { ...draft, name: draft.name.trim(), description: draft.description.trim() }
  }
}
