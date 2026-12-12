/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import {
  type FigmaNativeValue,
  type IFigmaPullPayloadV3,
  type IPullBlurEffectV3,
  type IPullEffectStyleV3,
  type IPullShadowEffectV3,
  type IPullTextStyleV3,
  type IPullVariableV3,
  isRgbaValue,
  type ResolvedType,
  SCOPES_BY_TYPE,
  tagsFromName,
  type UnitHint,
  type VariableScope,
  validateScopes,
  validateVariableName,
} from '@contract/v3'
import type {
  IExportModel,
  IModelCollection,
  IModelMode,
  IModelStyle,
  IModelTextStyle,
  IModelVariable,
  ModelEffect,
  ModelLiteral,
} from './interfaces/model'

/** FLOAT scopes Figma measures in px: such a variable is exported with the px unit. */
const DIMENSION_SCOPES: ReadonlySet<string> = new Set([
  'CORNER_RADIUS',
  'WIDTH_HEIGHT',
  'GAP',
  'STROKE_FLOAT',
  'EFFECT_FLOAT',
  'FONT_SIZE',
  'LINE_HEIGHT',
  'LETTER_SPACING',
  'PARAGRAPH_SPACING',
  'PARAGRAPH_INDENT',
])

/** Font weight of a Figma font style name; null when the name is not a known weight. */
const STYLE_WEIGHTS: Record<string, number> = {
  thin: 100,
  hairline: 100,
  extralight: 200,
  ultralight: 200,
  light: 300,
  regular: 400,
  normal: 400,
  book: 400,
  medium: 500,
  semibold: 600,
  demibold: 600,
  bold: 700,
  extrabold: 800,
  ultrabold: 800,
  black: 900,
  heavy: 900,
}

const MAX_ALIAS_DEPTH = 8
const MAX_STYLE_NAME = 255
const MAX_FONT_FAMILY = 255
const MAX_EFFECTS = 16

/**
 * Reads the open Figma file (a pull v3 payload) into the export model with the same rules a pull
 * into UISqueezy applies, so the files the plugin writes match the ones UISqueezy writes after a
 * pull: invalid names and scopes, values Figma cannot hold and aliases that would loop are left
 * out or written as their resolved value.
 */
export class ExportModelBuilder {
  static fromPull(payload: IFigmaPullPayloadV3): IExportModel {
    const collections: IModelCollection[] = []
    const collectionOf = new Map<string, IModelCollection>()
    const modeOf = new Map<string, IModelMode>()
    for (const figma of payload.collections) {
      const name = figma.name.slice(0, 100) || 'Collection'
      let collection = collections.find((other) => other.name === name)
      if (!collection) {
        const ordered = [
          figma.modes.find((mode) => mode.id === figma.defaultModeId) ?? figma.modes[0],
          ...figma.modes.filter((mode) => mode.id !== figma.defaultModeId),
        ].filter((mode) => mode !== undefined)
        const taken = new Set<string>()
        collection = {
          id: figma.id,
          name,
          modes: ordered.map((mode, index) => {
            const modeName = mode.name.slice(0, 100) || 'Mode'
            const key = ExportModelBuilder.modeKey(modeName, taken)
            taken.add(key)
            return { id: mode.id, key, name: modeName, isDefault: index === 0 }
          }),
        }
        collections.push(collection)
        for (const mode of collection.modes) modeOf.set(mode.id, mode)
      } else {
        const claimed = new Set<string>()
        for (const figmaMode of figma.modes) {
          let mode = collection.modes.find((other) => other.name === figmaMode.name && !claimed.has(other.id))
          if (!mode) {
            const modeName = figmaMode.name.slice(0, 100) || 'Mode'
            mode = {
              id: figmaMode.id,
              key: ExportModelBuilder.modeKey(modeName, new Set(collection.modes.map((other) => other.key))),
              name: modeName,
              isDefault: false,
            }
            collection.modes.push(mode)
          }
          claimed.add(mode.id)
          modeOf.set(figmaMode.id, mode)
        }
      }
      collectionOf.set(figma.id, collection)
    }

    const variables = new Map<string, IModelVariable>()
    const planned: Array<{ figma: IPullVariableV3; variable: IModelVariable }> = []
    const tokenOf = new Map<string, string>()
    const counts = new Map<string, number>()
    for (const figma of payload.variables) {
      const collection = collectionOf.get(figma.collectionId)
      if (!collection || validateVariableName(figma.name)) continue
      const scopes = figma.scopes.filter((scope) =>
        (SCOPES_BY_TYPE[figma.resolvedType] as readonly string[]).includes(scope),
      )
      const cleanScopes: VariableScope[] =
        scopes.length !== figma.scopes.length || validateScopes(figma.resolvedType, scopes) ? [] : scopes
      const unitHint: UnitHint | null =
        figma.resolvedType === 'FLOAT' && cleanScopes.some((scope) => DIMENSION_SCOPES.has(scope)) ? 'px' : null
      const valuesByMode: IModelVariable['valuesByMode'] = {}
      for (const [figmaModeId, raw] of Object.entries(figma.valuesByMode)) {
        const mode = modeOf.get(figmaModeId)
        if (!mode || !collection.modes.includes(mode)) continue
        const literal = ExportModelBuilder.literal(figma.resolvedType, 'value' in raw ? raw.value : raw.resolvedValue)
        if (literal !== null) valuesByMode[mode.id] = { kind: 'literal', value: literal }
      }
      const defaultMode = collection.modes[0]
      if (!defaultMode || !valuesByMode[defaultMode.id]) continue
      const taken = [...variables.values()].some(
        (other) => other.collectionId === collection.id && other.name === figma.name,
      )
      if (taken) continue
      const order = counts.get(collection.id) ?? 0
      counts.set(collection.id, order + 1)
      const variable: IModelVariable = {
        id: figma.id,
        collectionId: collection.id,
        name: figma.name,
        resolvedType: figma.resolvedType,
        scopes: cleanScopes,
        tags: tagsFromName(figma.name),
        unitHint,
        codeSyntax: { ...(figma.codeSyntax ?? {}) },
        description: figma.description ?? '',
        order,
        valuesByMode,
      }
      variables.set(variable.id, variable)
      tokenOf.set(figma.id, variable.id)
      planned.push({ figma, variable })
    }

    for (const { figma, variable } of planned) {
      const collection = collectionOf.get(figma.collectionId) as IModelCollection
      const entries = Object.entries(figma.valuesByMode)
        .map(([figmaModeId, raw]) => ({ mode: modeOf.get(figmaModeId), raw }))
        .filter(
          (entry): entry is { mode: IModelMode; raw: (typeof entry)['raw'] } =>
            entry.mode !== undefined && collection.modes.includes(entry.mode),
        )
        .sort((a, b) => collection.modes.indexOf(a.mode) - collection.modes.indexOf(b.mode))
      for (const { mode, raw } of entries) {
        if (!('alias' in raw) || !variable.valuesByMode[mode.id]) continue
        const targetId = tokenOf.get(raw.alias)
        const target = targetId ? variables.get(targetId) : undefined
        if (!target || target.id === variable.id || target.resolvedType !== variable.resolvedType) continue
        if (ExportModelBuilder.loops(variables, variable.id, target.id)) continue
        variable.valuesByMode[mode.id] = { kind: 'alias', variableId: target.id }
      }
    }

    const styles: IModelStyle[] = []
    const addStyle = (style: Omit<IModelStyle, 'order'>) => {
      if (styles.some((other) => other.type === style.type && other.name === style.name)) return
      styles.push({ ...style, order: styles.length })
    }
    for (const figma of payload.textStyles ?? []) {
      if (!ExportModelBuilder.validStyleName(figma.name)) continue
      const text = ExportModelBuilder.textStyle(figma, tokenOf, variables, collectionOf)
      if (!ExportModelBuilder.validText(text)) continue
      addStyle({
        id: figma.id,
        type: 'TEXT',
        name: figma.name,
        description: figma.description ?? '',
        text,
        effects: null,
      })
    }
    for (const figma of payload.effectStyles ?? []) {
      if (!ExportModelBuilder.validStyleName(figma.name) || figma.effects.length > MAX_EFFECTS) continue
      addStyle({
        id: figma.id,
        type: 'EFFECT',
        name: figma.name,
        description: figma.description ?? '',
        text: null,
        effects: ExportModelBuilder.effects(figma, tokenOf),
      })
    }

    return { collections, variables: [...variables.values()], styles }
  }

  /** Mode key from its name: lowercase ASCII words joined by `-`, unique in the collection. */
  static modeKey(name: string, taken: ReadonlySet<string>): string {
    const base =
      name
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 56) || 'mode'
    let key = base
    for (let i = 2; taken.has(key); i++) key = `${base}-${i}`
    return key
  }

  static literal(type: ResolvedType, value: FigmaNativeValue): ModelLiteral | null {
    switch (type) {
      case 'COLOR':
        return isRgbaValue(value) ? { r: value.r, g: value.g, b: value.b, a: value.a } : null
      case 'FLOAT':
        return typeof value === 'number' && Number.isFinite(value) ? value : null
      case 'STRING':
        return typeof value === 'string' && value.length <= 10000 ? value : null
      case 'BOOLEAN':
        return typeof value === 'boolean' ? value : null
    }
  }

  /** Would `from → to` close a loop of aliases (in any mode)? */
  static loops(variables: ReadonlyMap<string, IModelVariable>, fromId: string, toId: string): boolean {
    const seen = new Set<string>()
    const walk = (id: string): boolean => {
      if (id === fromId) return true
      if (seen.has(id)) return false
      seen.add(id)
      for (const value of Object.values(variables.get(id)?.valuesByMode ?? {})) {
        if (value.kind === 'alias' && walk(value.variableId)) return true
      }
      return false
    }
    return walk(toId)
  }

  static fontWeightOf(style: string): number | null {
    const words = style
      .toLowerCase()
      .replace(/italic|oblique/g, '')
      .replace(/[\s_-]+/g, '')
    if (!words) return 400
    return STYLE_WEIGHTS[words] ?? null
  }

  static validStyleName(name: string): boolean {
    if (typeof name !== 'string' || !name.trim() || name.length > MAX_STYLE_NAME) return false
    return name.split('/').every((segment) => segment.trim() !== '' && segment === segment.trim())
  }

  private static textStyle(
    figma: IPullTextStyleV3,
    tokenOf: ReadonlyMap<string, string>,
    variables: ReadonlyMap<string, IModelVariable>,
    collectionOf: ReadonlyMap<string, IModelCollection>,
  ): IModelTextStyle {
    const bindings: IModelTextStyle['bindings'] = {}
    for (const [field, bound] of Object.entries(figma.boundVariables ?? {})) {
      const tokenId = bound ? tokenOf.get(bound.id) : undefined
      if (tokenId) bindings[field] = tokenId
    }
    let fontWeight = ExportModelBuilder.fontWeightOf(figma.fontName.style)
    if (bindings.fontWeight) {
      const value = ExportModelBuilder.resolve(variables, [...new Set(collectionOf.values())], bindings.fontWeight)
      if (typeof value === 'number') fontWeight = value
    }
    return {
      fontFamily: figma.fontName.family,
      fontStyle: figma.fontName.style,
      fontWeight,
      fontSize: figma.fontSize,
      lineHeight: figma.lineHeight,
      letterSpacing: figma.letterSpacing,
      bindings,
    }
  }

  private static validText(text: IModelTextStyle): boolean {
    if (!text.fontFamily.trim() || text.fontFamily.length > MAX_FONT_FAMILY) return false
    if (!Number.isFinite(text.fontSize) || text.fontSize <= 0) return false
    if (text.fontWeight !== null && !(text.fontWeight >= 1 && text.fontWeight <= 1000)) return false
    if (text.lineHeight.unit !== 'AUTO' && !Number.isFinite(text.lineHeight.value)) return false
    return Number.isFinite(text.letterSpacing.value)
  }

  private static effects(figma: IPullEffectStyleV3, tokenOf: ReadonlyMap<string, string>): ModelEffect[] {
    return figma.effects.map((effect): ModelEffect => {
      if (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW') {
        const shadow = effect as IPullShadowEffectV3
        const bindings: Record<string, string> = {}
        for (const [field, bound] of Object.entries(shadow.boundVariables ?? {})) {
          const tokenId = bound ? tokenOf.get(bound.id) : undefined
          if (tokenId) bindings[field] = tokenId
        }
        return {
          type: shadow.type,
          color: shadow.color,
          offsetX: shadow.offset.x,
          offsetY: shadow.offset.y,
          radius: shadow.radius,
          spread: shadow.spread ?? 0,
          visible: shadow.visible,
          bindings,
        }
      }
      if (effect.type === 'LAYER_BLUR' || effect.type === 'BACKGROUND_BLUR') {
        const blur = effect as IPullBlurEffectV3
        return { type: blur.type, visible: blur.visible }
      }
      return { type: 'OTHER', visible: effect.visible }
    })
  }

  /** Default-mode value of a variable, aliases followed. */
  static resolve(
    variables: ReadonlyMap<string, IModelVariable>,
    collections: readonly IModelCollection[],
    variableId: string,
  ): ModelLiteral | null {
    const variable = variables.get(variableId)
    if (!variable) return null
    const collection = collections.find((other) => other.id === variable.collectionId)
    const mode = collection?.modes[0]
    return mode ? ExportModelBuilder.resolveIn(variables, collections, variableId, mode.id) : null
  }

  /** Value in a mode: an alias in the same collection keeps the mode, one to another collection reads its default. */
  static resolveIn(
    variables: ReadonlyMap<string, IModelVariable>,
    collections: readonly IModelCollection[],
    variableId: string,
    modeId: string,
    depth = 0,
  ): ModelLiteral | null {
    const variable = variables.get(variableId)
    const value = variable?.valuesByMode[modeId]
    if (!variable || !value) return null
    if (value.kind === 'literal') return value.value
    if (depth >= MAX_ALIAS_DEPTH) return null
    const target = variables.get(value.variableId)
    if (!target) return null
    let targetMode: string | undefined = modeId
    if (target.collectionId !== variable.collectionId) {
      targetMode = collections.find((other) => other.id === target.collectionId)?.modes[0]?.id
    }
    return targetMode ? ExportModelBuilder.resolveIn(variables, collections, target.id, targetMode, depth + 1) : null
  }
}
