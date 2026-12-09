/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { FIGMA_PULL_SCHEMA_VERSION, type IFigmaVariableFields, type IPullVariableItem } from '@contract'
import { VariableAliasGuard } from '../guards/variable-alias.guard'
import type { IPullPayload, IVariableSource, ValueFormatter } from '../interfaces'
import { PullCollectionMapper } from '../mappers/pull-collection.mapper'
import { FigmaVariableSource } from '../providers/figma-variable.source'
import { ModeContext } from '../providers/mode.context'
import { FigmaCollectionSnapshotBuilder } from './figma-collection-snapshot.builder'
import { PullPayloadNormalizer } from './pull-payload.normalizer'
import { PullValueCodec } from './pull-value.codec'
import { TokenGroupClassifier } from './token-group.classifier'

/**
 * Builds the pull payload from Figma variables and flattens payload items for size checks.
 */
export class PullCollector {
  /**
   * Builds the pull payload from UISqueezy and user collections. Aliases are resolved to their
   * values, the default mode is read via `defaultModeId`, and colors are deduplicated by shade
   * number because the same color can appear under a UISqueezy name and a user path.
   */
  static async collect(projectId: string, source?: IVariableSource): Promise<IPullPayload> {
    const variableSource = source ?? (await FigmaVariableSource.load())
    const collections = variableSource.collections
    const allVariables = variableSource.variables
    const modeContext = ModeContext.create(variableSource)

    const payload: IPullPayload = {
      schemaVersion: FIGMA_PULL_SCHEMA_VERSION,
      collections: [],
      figmaCollections: [],
      palette: [],
      successColor: [],
      warnColor: [],
      infoColor: [],
      errorColor: [],
      colorGroups: {},
      typography: null,
      radii: [],
      spacing: [],
      shadow: [],
      size: [],
      breakpoint: [],
      zIndices: [],
    }

    const typo = {
      fontFamilyBody: '',
      fontFamilyHeading: '',
      base: [] as IPullVariableItem[],
      fontSizeHeading: [] as IPullVariableItem[],
      fontSizeBody: [] as IPullVariableItem[],
      letterSpacing: [] as IPullVariableItem[],
      lineHeight: [] as IPullVariableItem[],
      fontWeight: [] as IPullVariableItem[],
      fontFamilyList: [] as IPullVariableItem[],
      paragraphSpacing: [] as IPullVariableItem[],
      customTokens: [] as IPullVariableItem[],
    }
    let hasTypography = false

    const colorCounters: Record<string, number> = {
      palette: 0,
      successColor: 0,
      warnColor: 0,
      infoColor: 0,
      errorColor: 0,
    }

    payload.figmaCollections = await FigmaCollectionSnapshotBuilder.build(
      projectId,
      collections,
      allVariables,
      modeContext,
    )

    for (const collection of collections) {
      const modeId = collection.defaultModeId
      const scopedCollectionName = TokenGroupClassifier.stripProjectCollectionPrefix(collection.name, projectId)
      const isUISqueezy = scopedCollectionName !== null

      const vars = allVariables.filter((v) => v.variableCollectionId === collection.id)

      for (const variable of vars) {
        let rawValue = variable.valuesByMode[modeId] as VariableValue
        if (rawValue === undefined || rawValue === null) continue

        if (VariableAliasGuard.isAlias(rawValue)) {
          const resolved = await ModeContext.resolveAlias(rawValue, collection.id, modeId, modeContext)
          if (resolved === null) continue
          rawValue = resolved
        }

        let group: string

        if (isUISqueezy && scopedCollectionName) {
          group = TokenGroupClassifier.collectionToGroup(collection.name, projectId)
        } else {
          const detected = TokenGroupClassifier.classifyVariableByScope(variable, collection.name)
          group = detected ?? 'unknown'
        }

        if (group === 'unknown') continue

        const cleanName = variable.name
        const sourceName = isUISqueezy ? PullValueCodec.readSourceName(variable) : undefined
        const identityName = sourceName || cleanName

        const formatValue: ValueFormatter =
          variable.resolvedType === 'COLOR'
            ? (raw) => (PullValueCodec.isFigmaColor(raw) ? PullValueCodec.figmaColorToEntry(raw, 0).hex : null)
            : variable.resolvedType === 'FLOAT'
              ? (raw) =>
                  typeof raw === 'number' ? PullValueCodec.formatFloatValue(variable, cleanName, group, raw) : null
              : (raw) => (typeof raw === 'string' ? raw : null)
        const fields = await ModeContext.figmaFieldsFor(variable, collection, formatValue, modeContext)

        if (variable.resolvedType === 'COLOR') {
          PullCollector.appendColorEntry({
            payload,
            colorCounters,
            group,
            isUISqueezy,
            cleanName,
            sourceName,
            variable,
            rawValue,
            fields,
          })
        } else if (variable.resolvedType === 'FLOAT') {
          const value = PullValueCodec.formatFloatValue(variable, cleanName, group, rawValue as number)
          const item = { name: cleanName, value, sourceName, ...fields }

          if (group === 'radii') payload.radii.push(item)
          else if (group === 'spacing') payload.spacing.push(item)
          else if (group === 'size') payload.size.push(item)
          else if (group === 'breakpoint') payload.breakpoint.push(item)
          else if (group === 'zIndices') {
            payload.zIndices.push(item)
          } else if (group === 'typography') {
            hasTypography = true
            PullCollector.appendTypographyFloat(typo, item, identityName, variable.scopes)
          }
        } else if (variable.resolvedType === 'STRING') {
          const value = rawValue as string
          const item = { name: cleanName, value, sourceName, ...fields }

          if (group === 'shadow') payload.shadow.push(item)
          else if (group === 'zIndices') payload.zIndices.push(item)
          else if (group === 'typography') {
            hasTypography = true
            PullCollector.appendTypographyString(typo, item, value, identityName, variable.scopes)
          }
        }
      }
    }

    if (hasTypography) {
      payload.typography = typo
    }

    PullPayloadNormalizer.normalize(payload)

    const usedCollectionIds = new Set(PullCollector.collectItems(payload).map((item) => item.figmaCollectionId))
    payload.collections = collections
      .filter((collection) => usedCollectionIds.has(collection.id))
      .map((collection) => PullCollectionMapper.toPullCollection(collection))

    return payload
  }

  /** Every item of the payload (colors, module variables, typography), for counting and checks. */
  static collectItems(payload: IPullPayload): IFigmaVariableFields[] {
    const typography = payload.typography
    return [
      ...payload.palette,
      ...payload.successColor,
      ...payload.warnColor,
      ...payload.infoColor,
      ...payload.errorColor,
      ...Object.values(payload.colorGroups).flat(),
      ...payload.radii,
      ...payload.spacing,
      ...payload.shadow,
      ...payload.size,
      ...payload.breakpoint,
      ...payload.zIndices,
      ...(typography
        ? [
            ...typography.base,
            ...typography.fontSizeHeading,
            ...typography.fontSizeBody,
            ...typography.letterSpacing,
            ...typography.lineHeight,
            ...typography.fontWeight,
            ...typography.fontFamilyList,
            ...typography.paragraphSpacing,
            ...typography.customTokens,
          ]
        : []),
    ]
  }

  private static appendColorEntry(input: {
    payload: IPullPayload
    colorCounters: Record<string, number>
    group: string
    isUISqueezy: boolean
    cleanName: string
    sourceName: string | undefined
    variable: Variable
    rawValue: VariableValue
    fields: IFigmaVariableFields
  }): void {
    const { payload, colorCounters, group, isUISqueezy, cleanName, sourceName, variable, rawValue, fields } = input

    let colorNumber: number
    let colorFamilyName: string | null = null

    if (isUISqueezy) {
      if (group.startsWith('colorGroup:')) {
        colorFamilyName = group.slice('colorGroup:'.length)
      }
      const parts = cleanName.split('/')
      const parsed = parseInt(parts[parts.length - 1], 10)
      if (Number.isNaN(parsed)) return
      colorNumber = parsed
    } else {
      const parts = cleanName.split('/')
      const lastPart = parts[parts.length - 1]
      const parsed = parseInt(lastPart, 10)

      if (group === 'palette') {
        colorFamilyName = PullCollector.colorFamilyPath(parts)
        if (!Number.isNaN(parsed)) {
          colorNumber = parsed
        } else {
          const next = (colorCounters[colorFamilyName] ?? 0) + 100
          colorCounters[colorFamilyName] = next
          colorNumber = next
        }
      } else {
        if (group.startsWith('colorGroup:')) colorFamilyName = group.slice('colorGroup:'.length)
        if (!Number.isNaN(parsed)) {
          colorNumber = parsed
        } else {
          const next = (colorCounters[group] ?? 0) + 100
          colorCounters[group] = next
          colorNumber = next
        }
      }
    }

    const entry = {
      ...PullValueCodec.figmaColorToEntry(rawValue as RGB | RGBA, colorNumber),
      sourceNumber: isUISqueezy ? PullValueCodec.readSourceNumber(variable) : undefined,
      name: cleanName,
      sourceName,
      ...fields,
    }

    if (colorFamilyName !== null) {
      if (!payload.colorGroups[colorFamilyName]) payload.colorGroups[colorFamilyName] = []
      payload.colorGroups[colorFamilyName].push(entry)
    } else if (group === 'palette') payload.palette.push(entry)
    else if (group === 'successColor') payload.successColor.push(entry)
    else if (group === 'warnColor') payload.warnColor.push(entry)
    else if (group === 'infoColor') payload.infoColor.push(entry)
    else if (group === 'errorColor') payload.errorColor.push(entry)
  }

  /**
   * Group of a user color path: every folder between an optional leading `color` and the tone, so
   * brands stay apart (`color/alpha/cyan/100` → `alpha/cyan`). A single folder keeps the old
   * name (`color/blue/500` → `blue`), and a flat name falls back to `palette`.
   */
  static colorFamilyPath(parts: string[]): string {
    const first = parts[0]?.toLowerCase()
    const folders = parts.slice(first === 'color' || first === 'colors' ? 1 : 0, -1)
    if (folders.length >= 2) return folders.join('/')
    return parts.length >= 2 ? parts[parts.length - 2] : 'palette'
  }

  private static appendTypographyFloat(
    typo: NonNullable<IPullPayload['typography']>,
    item: IPullVariableItem,
    identityName: string,
    scopes: readonly VariableScope[],
  ): void {
    const lower = identityName.toLowerCase()

    if (scopes.includes('FONT_SIZE')) {
      if (lower.includes('heading') || lower.includes('display') || lower.includes('title'))
        typo.fontSizeHeading.push(item)
      else typo.fontSizeBody.push(item)
    } else if (
      scopes.includes('LETTER_SPACING') ||
      lower.includes('letter-spacing') ||
      lower.includes('letter spacing')
    ) {
      typo.letterSpacing.push(item)
    } else if (scopes.includes('LINE_HEIGHT') || lower.includes('line-height') || lower.includes('line height')) {
      typo.lineHeight.push(item)
    } else if (scopes.includes('PARAGRAPH_SPACING') || scopes.includes('PARAGRAPH_INDENT')) {
      typo.paragraphSpacing.push(item)
    } else if (lower.includes('font-size-heading') || (lower.includes('font-size') && lower.includes('heading'))) {
      typo.fontSizeHeading.push(item)
    } else if (lower.includes('font-size-body') || (lower.includes('font-size') && lower.includes('body'))) {
      typo.fontSizeBody.push(item)
    } else {
      typo.base.push(item)
    }
  }

  private static appendTypographyString(
    typo: NonNullable<IPullPayload['typography']>,
    item: IPullVariableItem,
    value: string,
    identityName: string,
    scopes: readonly VariableScope[],
  ): void {
    const lower = identityName.toLowerCase()
    if (lower.includes('body')) typo.fontFamilyBody = value
    else if (lower.includes('heading')) typo.fontFamilyHeading = value
    else if (scopes.includes('FONT_WEIGHT') || scopes.includes('FONT_STYLE')) typo.fontWeight.push(item)
    else if (scopes.includes('FONT_FAMILY')) typo.fontFamilyList.push(item)
    else typo.base.push(item)
  }
}
