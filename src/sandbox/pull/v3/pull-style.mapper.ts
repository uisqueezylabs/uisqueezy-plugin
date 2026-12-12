/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type {
  IPullBoundVariableV3,
  IPullEffectStyleV3,
  IPullStyleBaseV3,
  IPullTextStyleV3,
  PullEffectV3,
  TextStyleBoundField,
} from '@contract/v3'
import { PLUGIN_DATA_KEYS } from '../../figma'

const TEXT_BOUND_FIELDS: readonly TextStyleBoundField[] = [
  'fontFamily',
  'fontStyle',
  'fontWeight',
  'fontSize',
  'lineHeight',
  'letterSpacing',
  'paragraphSpacing',
  'paragraphIndent',
]

const SHADOW_BOUND_FIELDS = ['color', 'radius', 'spread', 'offsetX', 'offsetY'] as const

type AliasLike = { id?: unknown } | undefined

/** Maps local text and effect styles to pull v3, with their variable bindings by Figma id. */
export class PullStyleMapper {
  static text(style: TextStyle): IPullTextStyleV3 {
    const mapped: IPullTextStyleV3 = {
      ...PullStyleMapper.base(style),
      fontName: { family: style.fontName.family, style: style.fontName.style },
      fontSize: style.fontSize,
      lineHeight: style.lineHeight.unit === 'AUTO' ? { unit: 'AUTO' } : { ...style.lineHeight },
      letterSpacing: { unit: style.letterSpacing.unit, value: style.letterSpacing.value },
      paragraphSpacing: style.paragraphSpacing,
      paragraphIndent: style.paragraphIndent,
      textCase: style.textCase,
      textDecoration: style.textDecoration,
    }
    if (style.leadingTrim) mapped.leadingTrim = style.leadingTrim
    const bound = PullStyleMapper.bindings(
      style.boundVariables as Record<string, AliasLike> | undefined,
      TEXT_BOUND_FIELDS,
    )
    if (bound) mapped.boundVariables = bound
    return mapped
  }

  static effect(style: EffectStyle): IPullEffectStyleV3 {
    return { ...PullStyleMapper.base(style), effects: style.effects.map((effect) => PullStyleMapper.effectOf(effect)) }
  }

  private static effectOf(effect: Effect): PullEffectV3 {
    const bound = (effect as { boundVariables?: Record<string, AliasLike> }).boundVariables
    if (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW') {
      const shadow = {
        type: effect.type,
        color: { r: effect.color.r, g: effect.color.g, b: effect.color.b, a: effect.color.a },
        offset: { x: effect.offset.x, y: effect.offset.y },
        radius: effect.radius,
        visible: effect.visible,
        blendMode: effect.blendMode,
        ...(typeof effect.spread === 'number' ? { spread: effect.spread } : {}),
        ...(effect.type === 'DROP_SHADOW' && typeof effect.showShadowBehindNode === 'boolean'
          ? { showShadowBehindNode: effect.showShadowBehindNode }
          : {}),
      }
      const bindings = PullStyleMapper.bindings(bound, SHADOW_BOUND_FIELDS)
      return bindings ? { ...shadow, boundVariables: bindings } : shadow
    }
    if (effect.type === 'LAYER_BLUR' || effect.type === 'BACKGROUND_BLUR') {
      const blur = { type: effect.type, radius: effect.radius, visible: effect.visible }
      const bindings = PullStyleMapper.bindings(bound, ['radius'] as const)
      return bindings ? { ...blur, boundVariables: bindings } : blur
    }
    return JSON.parse(JSON.stringify(effect)) as PullEffectV3
  }

  private static base(style: BaseStyle): IPullStyleBaseV3 {
    const mapped: IPullStyleBaseV3 = { id: style.id, name: style.name }
    if (style.key) mapped.key = style.key
    if (style.description) mapped.description = style.description
    if ((style as { hiddenFromPublishing?: boolean }).hiddenFromPublishing) mapped.hiddenFromPublishing = true
    const styleId = style.getPluginData(PLUGIN_DATA_KEYS.styleId)
    if (styleId) mapped.uisqueezy = { styleId }
    return mapped
  }

  private static bindings<F extends string>(
    bound: Record<string, AliasLike> | undefined,
    fields: readonly F[],
  ): Partial<Record<F, IPullBoundVariableV3>> | null {
    if (!bound) return null
    const result: Partial<Record<F, IPullBoundVariableV3>> = {}
    for (const field of fields) {
      const id = bound[field]?.id
      if (typeof id === 'string' && id) result[field] = { id }
    }
    return Object.keys(result).length ? result : null
  }
}
