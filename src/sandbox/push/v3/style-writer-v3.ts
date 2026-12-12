/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type {
  IPullEffectStyleV3,
  IPullTextStyleV3,
  IPushBoundVariableV3,
  IPushEffectStyleV3,
  IPushTextStyleV3,
  PushEffectV3,
} from '@contract/v3'
import { CURRENT } from '@/i18n/i18n'
import { PLUGIN_DATA_KEYS } from '../../figma'
import { PullStyleMapper } from '../../pull/v3/pull-style.mapper'
import { COLLECTION_DATA_KEYS } from '../appliers/applier.constants'
import type { IPushFigmaApi } from '../interfaces'
import type { IPushStyleApi } from '../interfaces/style-api'

type StyleState = Omit<IPullTextStyleV3, 'id'> | Omit<IPullEffectStyleV3, 'id'>

const TEXT_BOUND_FIELDS: readonly VariableBindableTextField[] = [
  'fontFamily',
  'fontStyle',
  'fontWeight',
  'fontSize',
  'lineHeight',
  'letterSpacing',
  'paragraphSpacing',
  'paragraphIndent',
]

const EPSILON = 1e-4

/**
 * Writes manifest v3 text and effect styles: finds the Figma style (linked id, plugin data, then
 * name), sets its fields and binds variables written in this push or already linked in the file.
 */
export class StyleWriterV3 {
  constructor(
    private readonly api: IPushFigmaApi,
    private readonly styles: IPushStyleApi,
    private readonly textStyles: TextStyle[],
    private readonly effectStyles: EffectStyle[],
    private readonly written: ReadonlyMap<string, Variable>,
  ) {}

  static async load(
    api: IPushFigmaApi,
    styles: IPushStyleApi,
    written: ReadonlyMap<string, Variable>,
  ): Promise<StyleWriterV3> {
    return new StyleWriterV3(
      api,
      styles,
      await styles.getLocalTextStyles(),
      await styles.getLocalEffectStyles(),
      written,
    )
  }

  findText(entry: IPushTextStyleV3, firstPushToFile: boolean): TextStyle | undefined {
    return StyleWriterV3.find(this.textStyles, entry, firstPushToFile)
  }

  findEffect(entry: IPushEffectStyleV3, firstPushToFile: boolean): EffectStyle | undefined {
    return StyleWriterV3.find(this.effectStyles, entry, firstPushToFile)
  }

  static find<S extends BaseStyle>(
    locals: readonly S[],
    entry: { styleId: string; name: string; figmaStyleId: string | null },
    firstPushToFile: boolean,
  ): S | undefined {
    if (entry.figmaStyleId) {
      const linked = locals.find((style) => style.id === entry.figmaStyleId)
      if (linked) return linked
    }
    const tagged = locals.find((style) => style.getPluginData(PLUGIN_DATA_KEYS.styleId) === entry.styleId)
    if (tagged) return tagged
    if (entry.figmaStyleId && !firstPushToFile) return undefined
    return locals.find((style) => style.name === entry.name)
  }

  static stateOf(style: TextStyle | EffectStyle): StyleState {
    const mapped = style.type === 'TEXT' ? PullStyleMapper.text(style) : PullStyleMapper.effect(style)
    const { id: _id, key: _key, uisqueezy: _uisqueezy, ...state } = mapped as typeof mapped & { key?: string }
    return state
  }

  /** True when the Figma style changed since the last sync: any baseline field differs. */
  static differsFromBaseline(style: TextStyle | EffectStyle, baseline: object | undefined): boolean {
    if (!baseline) return false
    const current = StyleWriterV3.stateOf(style) as Record<string, unknown>
    return Object.entries(baseline).some(
      ([field, value]) => field !== 'key' && field !== 'uisqueezy' && !StyleWriterV3.same(current[field], value),
    )
  }

  static same(a: unknown, b: unknown): boolean {
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < EPSILON
    if (a === b) return true
    if (Array.isArray(a) && Array.isArray(b)) {
      return a.length === b.length && a.every((item, index) => StyleWriterV3.same(item, b[index]))
    }
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      const keys = new Set([...Object.keys(a), ...Object.keys(b)])
      return [...keys].every((key) =>
        StyleWriterV3.same((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
      )
    }
    return (a === undefined || a === false || a === '') && (b === undefined || b === false || b === '')
  }

  async writeText(style: TextStyle, entry: IPushTextStyleV3, projectId: string, warnings: string[]): Promise<void> {
    await this.styles.loadFont(style.fontName).catch(() => null)
    try {
      await this.styles.loadFont(entry.fontName)
    } catch {
      throw new Error(
        CURRENT.t('messages.push.fontMissing', { font: `${entry.fontName.family} ${entry.fontName.style}` }),
      )
    }
    StyleWriterV3.writeBase(style, entry, projectId)
    style.fontName = { ...entry.fontName }
    style.fontSize = entry.fontSize
    style.lineHeight = (entry.lineHeight.unit === 'AUTO' ? { unit: 'AUTO' } : { ...entry.lineHeight }) as LineHeight
    style.letterSpacing = { ...entry.letterSpacing } as LetterSpacing
    style.paragraphSpacing = entry.paragraphSpacing
    style.paragraphIndent = entry.paragraphIndent
    style.textCase = entry.textCase as TextCase
    style.textDecoration = entry.textDecoration as TextDecoration
    if (entry.leadingTrim) (style as { leadingTrim: string }).leadingTrim = entry.leadingTrim

    const bound = (style.boundVariables ?? {}) as Record<string, { id?: string } | undefined>
    const wanted = (entry.boundVariables ?? {}) as Record<string, IPushBoundVariableV3 | undefined>
    for (const field of TEXT_BOUND_FIELDS) {
      const target = wanted[field]
      const variable = target ? await this.variableFor(target) : null
      if (target && !variable) {
        warnings.push(CURRENT.t('messages.push.boundTokenMissing', { name: entry.name, field }))
        continue
      }
      if ((variable?.id ?? null) === (bound[field]?.id ?? null)) continue
      style.setBoundVariable(field, variable)
    }
  }

  async writeEffect(
    style: EffectStyle,
    entry: IPushEffectStyleV3,
    projectId: string,
    warnings: string[],
  ): Promise<void> {
    StyleWriterV3.writeBase(style, entry, projectId)
    const effects: Effect[] = []
    for (const effect of entry.effects) effects.push(await this.effectOf(effect, entry.name, warnings))
    style.effects = effects
  }

  private async effectOf(effect: PushEffectV3, styleName: string, warnings: string[]): Promise<Effect> {
    let result: Effect
    let bindings: Record<string, IPushBoundVariableV3 | undefined> = {}
    if (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW') {
      const shadow = effect as Extract<PushEffectV3, { type: 'DROP_SHADOW' | 'INNER_SHADOW' }>
      result = {
        type: shadow.type,
        color: { ...shadow.color },
        offset: { ...shadow.offset },
        radius: shadow.radius,
        spread: shadow.spread,
        visible: shadow.visible,
        blendMode: shadow.blendMode as BlendMode,
        ...(shadow.type === 'DROP_SHADOW' && typeof shadow.showShadowBehindNode === 'boolean'
          ? { showShadowBehindNode: shadow.showShadowBehindNode }
          : {}),
      } as Effect
      bindings = shadow.boundVariables ?? {}
    } else if (effect.type === 'LAYER_BLUR' || effect.type === 'BACKGROUND_BLUR') {
      const blur = effect as Extract<PushEffectV3, { type: 'LAYER_BLUR' | 'BACKGROUND_BLUR' }>
      result = { type: blur.type, blurType: 'NORMAL', radius: blur.radius, visible: blur.visible } as Effect
      bindings = blur.boundVariables ?? {}
    } else {
      return JSON.parse(JSON.stringify(effect)) as Effect
    }
    for (const [field, target] of Object.entries(bindings)) {
      if (!target) continue
      const variable = await this.variableFor(target)
      if (!variable) {
        warnings.push(CURRENT.t('messages.push.boundTokenMissing', { name: styleName, field }))
        continue
      }
      result = this.styles.bindEffect(result, field as VariableBindableEffectField, variable)
    }
    return result
  }

  private async variableFor(target: IPushBoundVariableV3): Promise<Variable | null> {
    const written = this.written.get(target.tokenId)
    if (written) return written
    if (!target.figmaVariableId) return null
    const variable = await this.api.getVariableById(target.figmaVariableId)
    return variable && !variable.remote ? variable : null
  }

  private static writeBase(
    style: BaseStyle,
    entry: { name: string; description: string; hiddenFromPublishing: boolean; styleId: string },
    projectId: string,
  ): void {
    if (style.name !== entry.name) style.name = entry.name
    if (style.description !== entry.description) style.description = entry.description
    const publishing = style as { hiddenFromPublishing?: boolean }
    if (Boolean(publishing.hiddenFromPublishing) !== entry.hiddenFromPublishing) {
      publishing.hiddenFromPublishing = entry.hiddenFromPublishing
    }
    style.setPluginData(PLUGIN_DATA_KEYS.styleId, entry.styleId)
    style.setPluginData(COLLECTION_DATA_KEYS.projectId, projectId)
  }
}
