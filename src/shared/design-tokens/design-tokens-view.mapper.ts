/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type {
  FigmaNativeValue,
  IFigmaPullPayloadV3,
  IFigmaPushManifestV3,
  IPushEffectStyleV3,
  IPushTextStyleV3,
  IPushVariableV3,
  PushModeValueV3,
} from '@contract/v3'
import { CURRENT } from '@/i18n/i18n'
import type {
  DesignTokenValueView,
  IDesignTokenCollectionView,
  IDesignTokenStyleView,
  IDesignTokensView,
  IDesignTokenVariableView,
} from '@/types'
import { unsupportedText } from '../messages'
import { FIGMA_FILE_SOURCE_ID, LocalManifestBuilder } from './local-manifest.builder'

type Rgba = { r: number; g: number; b: number; a?: number }

const isShadow = (effect: { type: string }) => effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW'

/** Builds the plugin's design tokens screens from a push manifest v3 (what UISqueezy has now). */
export class DesignTokensViewMapper {
  /** The same screens from the open Figma file (no sign-in): what Figma has now. */
  static fromPull(payload: IFigmaPullPayloadV3, generatedAt?: string): IDesignTokensView {
    const view = DesignTokensViewMapper.fromManifest(LocalManifestBuilder.fromPull(payload, generatedAt))
    return payload.file.name ? { ...view, fileName: payload.file.name } : view
  }

  static fromManifest(manifest: IFigmaPushManifestV3): IDesignTokensView {
    const byToken = new Map(manifest.variables.map((variable) => [variable.tokenId, variable]))
    const ordered = [...manifest.variables].sort((a, b) => a.order - b.order)
    const collections: IDesignTokenCollectionView[] = manifest.collections.map((collection) => ({
      id: collection.id,
      name: collection.name,
      hiddenFromPublishing: collection.hiddenFromPublishing,
      linked: Boolean(collection.figmaCollectionId),
      modes: collection.modes.map((mode) => ({ id: mode.id, name: mode.name })),
      variables: ordered
        .filter((variable) => variable.collectionId === collection.id)
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
        .map((variable) => DesignTokensViewMapper.variable(variable, byToken)),
    }))
    const textStyles = [...manifest.textStyles]
      .sort((a, b) => a.order - b.order)
      .map((style) => DesignTokensViewMapper.textStyle(style))
    const effectStyles = [...manifest.effectStyles]
      .sort((a, b) => a.order - b.order)
      .map((style) => DesignTokensViewMapper.effectStyle(style))

    return {
      projectId: manifest.projectId,
      source: manifest.projectId === FIGMA_FILE_SOURCE_ID ? 'figma' : 'uisqueezy',
      generatedAt: manifest.generatedAt,
      collections,
      textStyles,
      effectStyles,
      unsupported: manifest.unsupported.map((item) => ({
        name: item.name,
        message: unsupportedText(item.reason, item.message),
      })),
      deletedInUISqueezy: manifest.deletedInUISqueezy.length + manifest.deletedStylesInUISqueezy.length,
      variableCount: manifest.variables.length,
      styleCount: textStyles.length + effectStyles.length,
    }
  }

  static variable(variable: IPushVariableV3, byToken: ReadonlyMap<string, IPushVariableV3>): IDesignTokenVariableView {
    const values: Record<string, DesignTokenValueView> = {}
    for (const [modeId, value] of Object.entries(variable.valuesByMode)) {
      values[modeId] = DesignTokensViewMapper.modeValue(value, variable.resolvedType, byToken)
    }
    return {
      tokenId: variable.tokenId,
      collectionId: variable.collectionId,
      name: variable.name,
      type: variable.resolvedType,
      description: variable.description,
      scopes: [...variable.scopes],
      tags: [...(variable.tags ?? [])],
      syncState: variable.syncState,
      values,
      ...(variable.originalValue ? { originalValue: variable.originalValue } : {}),
    }
  }

  static modeValue(
    value: PushModeValueV3,
    type: IPushVariableV3['resolvedType'],
    byToken: ReadonlyMap<string, IPushVariableV3>,
  ): DesignTokenValueView {
    if ('aliasTokenId' in value) {
      const target = byToken.get(value.aliasTokenId)
      const resolved = DesignTokensViewMapper.literal(value.resolvedValue, type)
      return {
        kind: 'alias',
        text: target ? target.name : resolved.text,
        aliasTokenId: value.aliasTokenId,
        ...(target ? {} : { broken: true }),
        ...(resolved.kind === 'color' ? { css: resolved.css } : {}),
      }
    }
    return DesignTokensViewMapper.literal(value.value, type)
  }

  static literal(value: FigmaNativeValue | undefined, type: IPushVariableV3['resolvedType']): DesignTokenValueView {
    if (value === undefined || value === null) return { kind: 'empty', text: '-' }
    if (type === 'COLOR' && typeof value === 'object') {
      const color = value as Rgba
      const css = DesignTokensViewMapper.css(color)
      return { kind: 'color', text: DesignTokensViewMapper.hex(color), css }
    }
    if (type === 'FLOAT' && typeof value === 'number') {
      return { kind: 'number', text: String(Math.round(value * 1000) / 1000) }
    }
    if (type === 'BOOLEAN') return { kind: 'boolean', text: value ? 'true' : 'false' }
    return { kind: 'string', text: String(value) }
  }

  static hex(color: Rgba): string {
    const channel = (part: number) =>
      Math.round(Math.min(1, Math.max(0, part)) * 255)
        .toString(16)
        .padStart(2, '0')
    const alpha = color.a ?? 1
    const base = `#${channel(color.r)}${channel(color.g)}${channel(color.b)}`.toUpperCase()
    return alpha < 1 ? `${base} ${Math.round(alpha * 100)}%` : base
  }

  static css(color: Rgba): string {
    const part = (value: number) => Math.round(Math.min(1, Math.max(0, value)) * 255)
    return `rgba(${part(color.r)}, ${part(color.g)}, ${part(color.b)}, ${color.a ?? 1})`
  }

  static textStyle(style: IPushTextStyleV3): IDesignTokenStyleView {
    const lineHeight =
      style.lineHeight.unit === 'AUTO'
        ? 'auto'
        : style.lineHeight.unit === 'PERCENT'
          ? `${style.lineHeight.value}%`
          : `${style.lineHeight.value}`
    return {
      styleId: style.styleId,
      kind: 'TEXT',
      group: 'typography',
      name: style.name,
      description: style.description,
      syncState: style.syncState,
      summary: `${style.fontName.family} ${style.fontName.style} · ${style.fontSize} / ${lineHeight}`,
      preview: {
        fontFamily: `"${style.fontName.family}", sans-serif`,
        fontSize: `${Math.min(style.fontSize, 28)}px`,
        fontWeight: DesignTokensViewMapper.weightOf(style.fontName.style),
        fontStyle: /italic/i.test(style.fontName.style) ? 'italic' : 'normal',
      },
    }
  }

  static effectStyle(style: IPushEffectStyleV3): IDesignTokenStyleView {
    const shadows: string[] = []
    const parts: string[] = []
    let blur = ''
    for (const effect of style.effects) {
      if (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW') {
        const shadow = effect as Extract<
          IPushEffectStyleV3['effects'][number],
          { type: 'DROP_SHADOW' | 'INNER_SHADOW' }
        >
        const inset = shadow.type === 'INNER_SHADOW' ? 'inset ' : ''
        const geometry = `${shadow.offset.x}px ${shadow.offset.y}px ${shadow.radius}px ${shadow.spread ?? 0}px`
        if (shadow.visible) shadows.push(`${inset}${geometry} ${DesignTokensViewMapper.css(shadow.color)}`)
        parts.push(
          `${shadow.type === 'INNER_SHADOW' ? CURRENT.t('messages.effects.innerShadow') : CURRENT.t('messages.effects.dropShadow')} ${geometry.replace(/px/g, '')}`,
        )
      } else if (effect.type === 'LAYER_BLUR' || effect.type === 'BACKGROUND_BLUR') {
        const radius = (effect as { radius: number }).radius
        if (effect.visible && effect.type === 'LAYER_BLUR') blur = `blur(${radius / 2}px)`
        parts.push(
          `${effect.type === 'LAYER_BLUR' ? CURRENT.t('messages.effects.layerBlur') : CURRENT.t('messages.effects.backgroundBlur')} ${radius}`,
        )
      } else {
        parts.push(effect.type.toLowerCase().replace(/_/g, ' '))
      }
    }
    const preview: Record<string, string> = {}
    if (shadows.length) preview.boxShadow = shadows.join(', ')
    if (blur) preview.filter = blur
    return {
      styleId: style.styleId,
      kind: 'EFFECT',
      group: style.effects.filter((effect) => effect.visible).every(isShadow) ? 'shadows' : 'blurs',
      name: style.name,
      description: style.description,
      syncState: style.syncState,
      summary: parts.join(' · ') || CURRENT.t('messages.effects.none'),
      preview,
    }
  }

  static weightOf(style: string): string {
    const name = style.toLowerCase().replace(/[\s-]/g, '')
    const weights: Array<[string, string]> = [
      ['thin', '100'],
      ['extralight', '200'],
      ['ultralight', '200'],
      ['light', '300'],
      ['medium', '500'],
      ['semibold', '600'],
      ['demibold', '600'],
      ['extrabold', '800'],
      ['ultrabold', '800'],
      ['bold', '700'],
      ['black', '900'],
      ['heavy', '900'],
    ]
    return weights.find(([key]) => name.includes(key))?.[1] ?? '400'
  }
}
