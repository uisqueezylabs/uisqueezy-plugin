/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PRESETS, type PresetKey } from '@contract/v3'
import type { ITranslate } from '@/i18n/i18n'
import { ColorFormat } from '@/shared/export/renderers/color.format'
import type {
  DesignTokenValueView,
  DesignTokenVariableType,
  IDesignTokenCollectionView,
  IDesignTokensView,
  IDesignTokenVariableView,
  ITokenDraft,
  TokenDraftErrors,
  TokenDraftValue,
} from '@/types'

const NUMBER = /^-?(\d+\.?\d*|\.\d+)$/

/** A token another token can point to. */
export interface ITokenAliasOption {
  variableId: string
  name: string
  collectionName: string
}

/** Builds, checks and compares the drafts the local token editor works on. */
export class TokenDraft {
  /** Default value of a type, used for new tokens and for modes without a value. */
  static defaultValue(type: DesignTokenVariableType): TokenDraftValue {
    if (type === 'COLOR') return { kind: 'color', text: '#000000' }
    if (type === 'FLOAT') return { kind: 'number', text: '0' }
    if (type === 'BOOLEAN') return { kind: 'boolean', value: false }
    return { kind: 'string', text: '' }
  }

  /** A new token; created from a token page (Font size) it takes that page's type, scopes and tags. */
  static empty(collection: IDesignTokenCollectionView, preset: PresetKey | null = null): ITokenDraft {
    const definition = preset ? PRESETS[preset] : null
    const type: DesignTokenVariableType = definition?.resolvedType ?? 'COLOR'
    return {
      collectionId: collection.id,
      name: '',
      type,
      description: '',
      values: Object.fromEntries(collection.modes.map((mode) => [mode.id, TokenDraft.defaultValue(type)])),
      ...(definition && preset
        ? {
            preset,
            scopes: [...definition.defaults.scopes],
            ...(definition.defaults.tags ? { tags: [...definition.defaults.tags] } : {}),
          }
        : {}),
    }
  }

  static fromView(variable: IDesignTokenVariableView, collection: IDesignTokenCollectionView): ITokenDraft {
    return {
      variableId: variable.tokenId,
      collectionId: collection.id,
      name: variable.name,
      type: variable.type,
      description: variable.description,
      values: Object.fromEntries(
        collection.modes.map((mode) => [mode.id, TokenDraft.fromValue(variable.values[mode.id], variable.type)]),
      ),
    }
  }

  static fromValue(value: DesignTokenValueView | undefined, type: DesignTokenVariableType): TokenDraftValue {
    if (!value || value.kind === 'empty') return TokenDraft.defaultValue(type)
    if (value.kind === 'alias') {
      return value.broken ? TokenDraft.defaultValue(type) : { kind: 'alias', variableId: value.aliasTokenId }
    }
    if (type === 'BOOLEAN') return { kind: 'boolean', value: value.text === 'true' }
    if (type === 'COLOR') return { kind: 'color', text: value.text }
    if (type === 'FLOAT') return { kind: 'number', text: value.text }
    return { kind: 'string', text: value.text }
  }

  /** Same draft with another type: own values reset to the type default, references dropped. */
  static withType(draft: ITokenDraft, type: DesignTokenVariableType): ITokenDraft {
    if (draft.type === type) return draft
    const { scopes: _scopes, tags: _tags, preset: _preset, ...rest } = draft
    return {
      ...rest,
      type,
      values: Object.fromEntries(Object.keys(rest.values).map((id) => [id, TokenDraft.defaultValue(type)])),
    }
  }

  /** Same draft in another collection: values keyed by that collection's modes. */
  static withCollection(draft: ITokenDraft, collection: IDesignTokenCollectionView): ITokenDraft {
    const first = Object.values(draft.values)[0]
    const value = first && first.kind !== 'alias' ? first : TokenDraft.defaultValue(draft.type)
    return {
      ...draft,
      collectionId: collection.id,
      values: Object.fromEntries(collection.modes.map((mode) => [mode.id, value])),
    }
  }

  /** Tokens of the same type the draft may point to (never itself). */
  static aliasOptions(view: IDesignTokensView, draft: ITokenDraft): ITokenAliasOption[] {
    const out: ITokenAliasOption[] = []
    for (const collection of view.collections) {
      for (const variable of collection.variables) {
        if (variable.type !== draft.type || variable.tokenId === draft.variableId) continue
        out.push({ variableId: variable.tokenId, name: variable.name, collectionName: collection.name })
      }
    }
    return out
  }

  /** Field errors, empty when the draft can be saved. Rules follow Figma: names with `/` groups, no `.`, `{` or `}`. */
  static validate(draft: ITokenDraft, view: IDesignTokensView, i18n: ITranslate): TokenDraftErrors {
    const errors: TokenDraftErrors = {}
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
  static changed(draft: ITokenDraft, initial: ITokenDraft): boolean {
    if (!draft.variableId) return true
    return JSON.stringify(TokenDraft.normalize(draft)) !== JSON.stringify(TokenDraft.normalize(initial))
  }

  /** The draft with trimmed name and description, as the sandbox writes it. */
  static normalize(draft: ITokenDraft): ITokenDraft {
    return { ...draft, name: draft.name.trim(), description: draft.description.trim() }
  }
}
