/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import {
  FIGMA_PUSH_V3_SCHEMA_VERSION,
  type IFigmaPullPayloadV3,
  type IFigmaPushManifestV3,
  type IPullBlurEffectV3,
  type IPullBoundVariableV3,
  type IPullEffectStyleV3,
  type IPullShadowEffectV3,
  type IPullTextStyleV3,
  type IPullVariableV3,
  type IPushBoundVariableV3,
  type IPushEffectStyleV3,
  type IPushTextStyleV3,
  type IPushVariableV3,
  type PullModeValueV3,
  type PushEffectV3,
  type PushModeValueV3,
  tagsFromName,
} from '@contract/v3'

/** Id the design tokens view carries when it was read from the open Figma file, not from UISqueezy. */
export const FIGMA_FILE_SOURCE_ID = 'figma-file'

/**
 * Turns what the open Figma file has (a pull v3 payload) into the manifest shape the design tokens
 * screens and exporters read, so the plugin works without signing in. Figma ids stand in for
 * UISqueezy ids; aliases to libraries outside the file keep their resolved value.
 */
export class LocalManifestBuilder {
  static fromPull(payload: IFigmaPullPayloadV3, generatedAt: string = new Date().toISOString()): IFigmaPushManifestV3 {
    const local = new Set(payload.variables.map((variable) => variable.id))
    const ordered = LocalManifestBuilder.aliasTargetsFirst(payload.variables, local)

    return {
      schemaVersion: FIGMA_PUSH_V3_SCHEMA_VERSION,
      projectId: FIGMA_FILE_SOURCE_ID,
      generatedAt,
      file: { uisqueezyFileId: payload.file.uisqueezyFileId, firstPushToFile: false },
      baseFontSize: 16,
      collections: payload.collections.map((collection) => {
        const modes = [...collection.modes]
        const defaultIndex = modes.findIndex((mode) => mode.id === collection.defaultModeId)
        if (defaultIndex > 0) modes.unshift(...modes.splice(defaultIndex, 1))
        return {
          id: collection.id,
          name: collection.name,
          hiddenFromPublishing: collection.hiddenFromPublishing ?? false,
          figmaCollectionId: collection.id,
          modes: modes.map((mode) => ({ id: mode.id, name: mode.name, figmaModeId: mode.id })),
        }
      }),
      variables: ordered.map((variable, order) => LocalManifestBuilder.variable(variable, order + 1, local)),
      unsupported: [],
      deletedInUISqueezy: [],
      textStyles: (payload.textStyles ?? []).map((style, order) =>
        LocalManifestBuilder.textStyle(style, order + 1, local),
      ),
      effectStyles: (payload.effectStyles ?? []).map((style, order) =>
        LocalManifestBuilder.effectStyle(style, order + 1, local),
      ),
      deletedStylesInUISqueezy: [],
    }
  }

  static variable(variable: IPullVariableV3, order: number, local: ReadonlySet<string>): IPushVariableV3 {
    const valuesByMode: Record<string, PushModeValueV3> = {}
    for (const [modeId, value] of Object.entries(variable.valuesByMode)) {
      valuesByMode[modeId] = LocalManifestBuilder.modeValue(value, local)
    }
    return {
      order,
      tokenId: variable.id,
      collectionId: variable.collectionId,
      name: variable.name,
      resolvedType: variable.resolvedType,
      scopes: [...variable.scopes],
      tags: tagsFromName(variable.name),
      codeSyntax: { ...(variable.codeSyntax ?? {}) },
      description: variable.description ?? '',
      hiddenFromPublishing: variable.hiddenFromPublishing ?? false,
      figmaVariableId: variable.id,
      valuesByMode,
      syncState: 'unchanged',
      manifestHash: '',
    }
  }

  static modeValue(value: PullModeValueV3, local: ReadonlySet<string>): PushModeValueV3 {
    if (!('alias' in value)) return { value: value.value }
    if (!local.has(value.alias)) return { value: value.resolvedValue }
    return { aliasTokenId: value.alias, alias: value.alias, resolvedValue: value.resolvedValue }
  }

  static textStyle(style: IPullTextStyleV3, order: number, local: ReadonlySet<string>): IPushTextStyleV3 {
    return {
      order,
      styleId: style.id,
      name: style.name,
      description: style.description ?? '',
      hiddenFromPublishing: style.hiddenFromPublishing ?? false,
      figmaStyleId: style.id,
      syncState: 'unchanged',
      manifestHash: '',
      fontName: { ...style.fontName },
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing,
      paragraphSpacing: style.paragraphSpacing,
      paragraphIndent: style.paragraphIndent,
      textCase: style.textCase,
      textDecoration: style.textDecoration,
      leadingTrim: style.leadingTrim ?? 'NONE',
      boundVariables: LocalManifestBuilder.bound(style.boundVariables, local),
    }
  }

  static effectStyle(style: IPullEffectStyleV3, order: number, local: ReadonlySet<string>): IPushEffectStyleV3 {
    return {
      order,
      styleId: style.id,
      name: style.name,
      description: style.description ?? '',
      hiddenFromPublishing: style.hiddenFromPublishing ?? false,
      figmaStyleId: style.id,
      syncState: 'unchanged',
      manifestHash: '',
      effects: style.effects.map((effect) => {
        if (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW') {
          const shadow = effect as IPullShadowEffectV3
          return {
            ...shadow,
            color: { ...shadow.color, a: shadow.color.a ?? 1 },
            spread: shadow.spread ?? 0,
            boundVariables: LocalManifestBuilder.bound(shadow.boundVariables, local),
          } as PushEffectV3
        }
        if (effect.type === 'LAYER_BLUR' || effect.type === 'BACKGROUND_BLUR') {
          const blur = effect as IPullBlurEffectV3
          return { ...blur, boundVariables: LocalManifestBuilder.bound(blur.boundVariables, local) } as PushEffectV3
        }
        return { ...effect } as PushEffectV3
      }),
    }
  }

  /** Bindings to variables of this file; bindings to libraries are left out (their value is already in the style). */
  static bound<K extends string>(
    bindings: Partial<Record<K, IPullBoundVariableV3>> | undefined,
    local: ReadonlySet<string>,
  ): Partial<Record<K, IPushBoundVariableV3>> {
    const out: Partial<Record<K, IPushBoundVariableV3>> = {}
    for (const [field, binding] of Object.entries(bindings ?? {}) as Array<[K, IPullBoundVariableV3 | undefined]>) {
      if (binding && local.has(binding.id)) out[field] = { tokenId: binding.id, figmaVariableId: binding.id }
    }
    return out
  }

  /** Alias targets before the variables that point at them (the order the manifest promises). */
  static aliasTargetsFirst(variables: readonly IPullVariableV3[], local: ReadonlySet<string>): IPullVariableV3[] {
    const byId = new Map(variables.map((variable) => [variable.id, variable]))
    const placed = new Set<string>()
    const visiting = new Set<string>()
    const out: IPullVariableV3[] = []
    const visit = (variable: IPullVariableV3) => {
      if (placed.has(variable.id) || visiting.has(variable.id)) return
      visiting.add(variable.id)
      for (const value of Object.values(variable.valuesByMode)) {
        if ('alias' in value && local.has(value.alias)) {
          const target = byId.get(value.alias)
          if (target) visit(target)
        }
      }
      visiting.delete(variable.id)
      placed.add(variable.id)
      out.push(variable)
    }
    for (const variable of variables) visit(variable)
    return out
  }
}
