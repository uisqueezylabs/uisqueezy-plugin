/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type IRgbaValue, type PresetKey, presetsOf, rgbaToHex } from '@contract/v3'
import { DtcgValueMapper } from './dtcg-value.mapper'
import { ExportGraphQuery } from './export-graph.query'
import { ExportModelBuilder } from './export-model.builder'
import type {
  GraphValue,
  IColorLiteral,
  IDimensionLiteral,
  IExportGraph,
  IGraphAxis,
  IGraphBinding,
  IGraphNode,
  IShadowLayer,
  Literal,
  ShadowField,
  TokenModule,
  TokenType,
} from './interfaces/graph'
import type {
  IExportModel,
  IModelCollection,
  IModelShadowEffect,
  IModelStyle,
  IModelVariable,
  ModelLiteral,
} from './interfaces/model'
import type {
  DtcgTokenType,
  IDtcgToken,
  IDtcgTree,
  IExportSource,
  IExportView,
  IVariableEntry,
} from './interfaces/source'
import { LiteralFormat } from './literal.format'

/** Export category of a preset: Tailwind namespace, Swift/Kotlin group. */
const CATEGORY: Record<PresetKey, TokenModule> = {
  colors: 'color',
  space: 'spacing',
  size: 'size',
  radius: 'radii',
  borderWidth: 'size',
  opacity: 'size',
  fontSize: 'typography',
  fontWeight: 'typography',
  lineHeight: 'typography',
  letterSpacing: 'typography',
  paragraphSpacing: 'typography',
  zIndex: 'zIndex',
  breakpoint: 'breakpoint',
  genericDimension: 'size',
  fontFamily: 'typography',
  fontStyle: 'typography',
  productCopy: 'size',
  otherStrings: 'size',
  options: 'size',
}

const DIMENSION_UNITS = new Set(['px', 'rem', 'em', '%', 'ms', 's'])

const DTCG_TYPES: Partial<Record<TokenType, DtcgTokenType>> = {
  color: 'color',
  dimension: 'dimension',
  number: 'number',
  fontWeight: 'fontWeight',
  fontFamily: 'fontFamily',
  shadow: 'shadow',
}

/** CSS custom property / SCSS variable body: letters, digits, `_`, `-` and any non-ASCII character. */
const VALID_BODY = /^[A-Za-z0-9_\-\u0080-￿]+$/
const INVALID_RUN = /[^A-Za-z0-9_\-\u0080-￿]+/g

const round = (n: number) => Math.round(n * 10000) / 10000
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

export const exportSlug = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'x'

/**
 * What every export file is written from: names, values, modes and references of the file's
 * variables and styles.
 *  - Names: `color/primary/500` → DTCG `color.primary.500`, CSS `--color-primary-500` (or the
 *    variable's Web code syntax). A name used in several collections is prefixed with the
 *    collection name in all of them.
 *  - Modes: every collection with more than one mode is an axis (`[data-<collection>="<mode>"]`).
 *  - Booleans are left out (no CSS or DTCG form). Effect styles made only of shadows become shadow
 *    tokens; text styles become DTCG typography.
 */
export class ExportSourceBuilder {
  static build(model: IExportModel, view: IExportView = {}): IExportSource {
    const collections = ExportSourceBuilder.pick(model.collections, view.collections)
    const included = new Set(collections.map((collection) => collection.id))
    const keys = ExportSourceBuilder.axisKeys(collections)
    const indexOf = new Map(collections.map((collection, index) => [collection.id, index] as const))
    const byId = new Map(model.variables.map((variable) => [variable.id, variable] as const))
    const variables = model.variables
      .filter((variable) => variable.resolvedType !== 'BOOLEAN' && included.has(variable.collectionId))
      .sort(
        (a, b) =>
          (indexOf.get(a.collectionId) ?? 0) - (indexOf.get(b.collectionId) ?? 0) ||
          a.order - b.order ||
          a.name.localeCompare(b.name),
      )
    const exported = new Set(variables.map((variable) => variable.id))
    const linkable = (id: string) => !view.resolveAliases && exported.has(id)
    const paths = ExportSourceBuilder.paths(model.collections, variables)
    const resolveIn = (id: string, modeId: string) => ExportModelBuilder.resolveIn(byId, model.collections, id, modeId)
    const resolveDefault = (id: string) => ExportModelBuilder.resolve(byId, model.collections, id)

    const axes: IGraphAxis[] = collections
      .filter((collection) => collection.modes.length > 1)
      .map((collection) => ({
        id: collection.id,
        key: keys.get(collection.id) as string,
        name: collection.name,
        modes: collection.modes.map((mode, index) => ({
          id: mode.id,
          key: mode.key,
          name: mode.name,
          isDefault: index === 0,
        })),
      }))
    const multiMode = new Set(axes.map((axis) => axis.id))

    const nodes = new Map<string, IGraphNode>()
    const bindings: IGraphBinding[] = []
    const presets = new Map<string, PresetKey | null>()
    for (const variable of variables) {
      const { module, preset } = ExportSourceBuilder.category(variable)
      const type = ExportSourceBuilder.tokenType(variable, preset)
      presets.set(variable.id, preset)
      const collection = model.collections.find((other) => other.id === variable.collectionId) as IModelCollection
      const defaultMode = collection.modes[0]
      const resolved = defaultMode ? resolveIn(variable.id, defaultMode.id) : null
      if (resolved === null || !defaultMode) continue
      nodes.set(variable.id, {
        id: variable.id,
        module,
        type,
        literal: ExportSourceBuilder.literal(variable, type, resolved),
        label: variable.name,
      })
      const graphValueOf = (modeId: string): GraphValue | null => {
        const value = variable.valuesByMode[modeId]
        if (!value) return null
        if (value.kind === 'alias' && linkable(value.variableId)) return { kind: 'ref', tokenId: value.variableId }
        const literal = resolveIn(variable.id, modeId)
        return literal === null
          ? null
          : { kind: 'literal', value: ExportSourceBuilder.literal(variable, type, literal) }
      }
      const base = graphValueOf(defaultMode.id)
      if (base?.kind === 'ref') bindings.push({ tokenId: variable.id, modeId: null, value: base })
      if (multiMode.has(collection.id)) {
        for (const mode of collection.modes.slice(1)) {
          const value = graphValueOf(mode.id)
          if (value) bindings.push({ tokenId: variable.id, modeId: mode.id, value })
        }
      }
    }

    const shadowStyles = model.styles
      .filter(ExportSourceBuilder.isShadowStyle)
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    const variablePaths = new Set([...paths.values()].map((path) => path.join('/')))
    for (const style of shadowStyles) {
      const segments = style.name.split('/').map((segment) => segment.trim())
      paths.set(style.id, variablePaths.has(segments.join('/')) ? ['styles', ...segments] : segments)
      presets.set(style.id, null)
      const layers = ExportSourceBuilder.shadowLayers(byId, resolveDefault, style)
      nodes.set(style.id, {
        id: style.id,
        module: 'shadow',
        type: 'shadow',
        literal: layers.length ? layers : { raw: 'none' },
        label: style.name,
      })
      const refs = ExportSourceBuilder.shadowRefs(byId, style, linkable)
      if (layers.length && refs.some((ref) => Object.keys(ref).length)) {
        bindings.push({
          tokenId: style.id,
          modeId: null,
          value: {
            kind: 'composite',
            value: layers.map((layer, index) => ({
              ...layer,
              ...Object.fromEntries(Object.entries(refs[index] ?? {}).map(([field, id]) => [field, { ref: id }])),
            })),
          },
        })
      }
    }

    const bindingMap = new Map<string, Map<string, IGraphBinding>>()
    for (const binding of bindings) {
      const perToken = bindingMap.get(binding.tokenId) ?? new Map<string, IGraphBinding>()
      perToken.set(binding.modeId ?? ExportGraphQuery.BASE, binding)
      bindingMap.set(binding.tokenId, perToken)
    }
    const graph: IExportGraph = {
      nodes,
      bindings: bindingMap,
      axes,
      exportAxes: axes.map((axis) => ({ axis, modes: axis.modes.filter((mode) => !mode.isDefault) })),
    }

    const tree: IDtcgTree = { tokens: [], skipped: [] }
    // Creation order (variables in file order, then text and effect styles): decides name collisions.
    const created = new Map<string, number>(
      [...model.variables, ...model.styles].map((owner, index) => [owner.id, index] as const),
    )
    const orderOf = (id: string) => created.get(id) ?? 0
    const treeToken = (id: string, name: string, description: string) => {
      const node = nodes.get(id)
      if (!node) return
      const path = paths.get(id) as string[]
      const type = DTCG_TYPES[node.type]
      const mapped = type ? DtcgValueMapper.map(type, node.module, node.literal) : null
      if (!type || !mapped) {
        tree.skipped.push({ id, path })
        return
      }
      tree.tokens.push({
        path,
        type,
        value: mapped.value,
        ...(description ? { description } : {}),
        id,
        module: node.module,
        originalPath: name,
        order: orderOf(id),
      })
    }
    for (const variable of variables) treeToken(variable.id, variable.name, variable.description)
    for (const style of shadowStyles) treeToken(style.id, style.name, style.description)

    const textStyles = model.styles
      .filter((style) => style.type === 'TEXT')
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    for (const style of textStyles) {
      const typography = ExportSourceBuilder.typography(byId, resolveDefault, style)
      if (!typography) continue
      const segments = style.name.split('/').map((segment) => segment.trim())
      const path = variablePaths.has(segments.join('/')) ? ['styles', ...segments] : segments
      paths.set(style.id, path)
      presets.set(style.id, null)
      const aliases = Object.fromEntries(Object.entries(typography.aliases).filter(([, id]) => id && linkable(id)))
      const token: IDtcgToken = {
        path,
        type: 'typography',
        value: typography.value,
        ...(Object.keys(aliases).length ? { fieldAliases: aliases } : {}),
        ...(style.description ? { description: style.description } : {}),
        id: style.id,
        module: 'typography',
        originalPath: style.name,
        order: orderOf(style.id),
      }
      tree.tokens.push(token)
    }

    const codeName = (owner: IModelVariable | IModelStyle): string | null => {
      const web = 'codeSyntax' in owner ? (owner.codeSyntax.WEB ?? '') : ''
      const match = /^\s*var\(\s*--([^\s,)]+)\s*\)\s*$/.exec(web)
      return match?.[1] ?? null
    }
    const entries = (prefix: '--' | '$'): IVariableEntry[] =>
      ExportSourceBuilder.dedupe(
        ExportSourceBuilder.sanitize(
          prefix,
          [...variables, ...shadowStyles]
            .filter((owner) => nodes.has(owner.id))
            .map((owner) => {
              const node = nodes.get(owner.id) as IGraphNode
              const body = codeName(owner) ?? (paths.get(owner.id) as string[]).map(exportSlug).join('-')
              return {
                name: `${prefix}${body}`,
                value: ExportSourceBuilder.literalText(node),
                tokenId: owner.id,
              }
            }),
        ),
      )

    return { graph, tree, css: entries('--'), scss: entries('$'), paths, presets }
  }

  static literalText(node: IGraphNode): string {
    return LiteralFormat.toString(node.type, node.literal)
  }

  static pick(all: IModelCollection[], wanted: string[] | undefined): IModelCollection[] {
    if (!wanted?.length) return all
    const keys = new Set(wanted.map((value) => value.trim().toLowerCase()))
    return all.filter(
      (collection) => keys.has(collection.id.toLowerCase()) || keys.has(collection.name.trim().toLowerCase()),
    )
  }

  /** Collection keys (the CSS mode selector `data-<key>`): from the name, unique. */
  static axisKeys(collections: IModelCollection[]): Map<string, string> {
    const keys = new Map<string, string>()
    const taken = new Set<string>()
    for (const collection of collections) {
      const base = exportSlug(collection.name)
      let key = base
      for (let n = 2; taken.has(key); n++) key = `${base}-${n}`
      taken.add(key)
      keys.set(collection.id, key)
    }
    return keys
  }

  /** Export paths; a name used in several collections gets the collection name in front everywhere. */
  static paths(collections: IModelCollection[], variables: IModelVariable[]): Map<string, string[]> {
    const order = new Map(collections.map((collection, index) => [collection.id, index] as const))
    const byName = new Map<string, IModelVariable[]>()
    for (const variable of variables) {
      const key = variable.name.trim()
      byName.set(key, [...(byName.get(key) ?? []), variable])
    }
    const paths = new Map<string, string[]>()
    for (const same of byName.values()) {
      same.sort((a, b) => (order.get(a.collectionId) ?? 0) - (order.get(b.collectionId) ?? 0))
      const collides = new Set(same.map((variable) => variable.collectionId)).size > 1
      for (const variable of same) {
        const segments = variable.name.split('/').map((segment) => segment.trim())
        const collection = collections.find((other) => other.id === variable.collectionId) as IModelCollection
        paths.set(variable.id, collides ? [collection.name.trim(), ...segments] : segments)
      }
    }
    return paths
  }

  static category(variable: IModelVariable): { module: TokenModule; preset: PresetKey | null } {
    if (variable.tags.includes('shadow')) return { module: 'shadow', preset: null }
    if (variable.tags.includes('z-index')) return { module: 'zIndex', preset: 'zIndex' }
    if (variable.tags.includes('breakpoint')) return { module: 'breakpoint', preset: 'breakpoint' }
    const [preset] = presetsOf(variable)
    if (!preset) return { module: 'size', preset: null }
    return { module: CATEGORY[preset], preset }
  }

  static tokenType(variable: IModelVariable, preset: PresetKey | null): TokenType {
    switch (variable.resolvedType) {
      case 'COLOR':
        return 'color'
      case 'FLOAT':
        if (preset === 'fontWeight') return 'fontWeight'
        return variable.unitHint && DIMENSION_UNITS.has(variable.unitHint) ? 'dimension' : 'number'
      default:
        if (variable.tags.includes('shadow')) return 'shadow'
        return preset === 'fontFamily' ? 'fontFamily' : 'number'
    }
  }

  static colorLiteral({ r, g, b, a }: IRgbaValue): IColorLiteral {
    const color: IColorLiteral = { colorSpace: 'srgb', components: [r, g, b], hex: rgbaToHex({ r, g, b, a: 1 }) }
    if (a !== 1) color.alpha = a
    return color
  }

  static literal(variable: IModelVariable, type: TokenType, value: ModelLiteral): Literal {
    if (variable.resolvedType === 'COLOR') return ExportSourceBuilder.colorLiteral(value as IRgbaValue)
    if (variable.resolvedType === 'FLOAT') {
      return type === 'dimension' ? { value: value as number, unit: variable.unitHint as string } : (value as number)
    }
    if (type === 'fontFamily') return String(value)
    return { raw: String(value) }
  }

  static isShadowStyle(style: IModelStyle): boolean {
    return (
      style.type === 'EFFECT' &&
      !!style.effects &&
      style.effects
        .filter((effect) => effect.visible)
        .every((effect) => effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW')
    )
  }

  private static visibleShadows(style: IModelStyle): IModelShadowEffect[] {
    return (style.effects ?? []).filter(
      (effect): effect is IModelShadowEffect =>
        effect.visible && (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW'),
    )
  }

  private static shadowLayers(
    byId: ReadonlyMap<string, IModelVariable>,
    resolveDefault: (id: string) => ModelLiteral | null,
    style: IModelStyle,
  ): IShadowLayer[] {
    const bound = (id: string | undefined) => (id ? resolveDefault(id) : null)
    return ExportSourceBuilder.visibleShadows(style).map((effect) => {
      const color = bound(effect.bindings.color)
      const resolved = { ...effect }
      if (color && typeof color === 'object') resolved.color = color
      for (const field of ['offsetX', 'offsetY', 'radius', 'spread'] as const) {
        const id = effect.bindings[field]
        const variable = id ? byId.get(id) : undefined
        const value = bound(id)
        if (typeof value === 'number' && (!variable?.unitHint || variable.unitHint === 'px')) resolved[field] = value
      }
      const dimension = (field: 'offsetX' | 'offsetY' | 'radius' | 'spread'): IDimensionLiteral => {
        const id = effect.bindings[field]
        const variable = id ? byId.get(id) : undefined
        const value = bound(id)
        if (variable?.unitHint === 'rem' && typeof value === 'number') return { value, unit: 'rem' }
        return { value: resolved[field], unit: 'px' }
      }
      const layer: IShadowLayer = {
        color: ExportSourceBuilder.colorLiteral(resolved.color),
        offsetX: dimension('offsetX'),
        offsetY: dimension('offsetY'),
        blur: dimension('radius'),
        spread: dimension('spread'),
      }
      if (effect.type === 'INNER_SHADOW') layer.inset = true
      return layer
    })
  }

  private static shadowRefs(
    byId: ReadonlyMap<string, IModelVariable>,
    style: IModelStyle,
    linkable: (id: string) => boolean,
  ): Array<Partial<Record<ShadowField, string>>> {
    const fields = { color: 'color', offsetX: 'offsetX', offsetY: 'offsetY', radius: 'blur', spread: 'spread' } as const
    return ExportSourceBuilder.visibleShadows(style).map((effect) => {
      const refs: Partial<Record<ShadowField, string>> = {}
      for (const [field, layerField] of Object.entries(fields)) {
        const id = effect.bindings[field as keyof IModelShadowEffect['bindings']]
        const variable = id ? byId.get(id) : undefined
        if (variable && linkable(variable.id)) refs[layerField] = variable.id
      }
      return refs
    })
  }

  private static typography(
    byId: ReadonlyMap<string, IModelVariable>,
    resolveDefault: (id: string) => ModelLiteral | null,
    style: IModelStyle,
  ): { value: Record<string, unknown>; aliases: Partial<Record<string, string>> } | null {
    const text = style.text
    if (style.type !== 'TEXT' || !text) return null
    const b = text.bindings
    const bound = (id: string | undefined) => {
      const variable = id ? byId.get(id) : undefined
      return variable ? { variable, value: resolveDefault(variable.id) } : null
    }
    const dimensionOf = (id: string | undefined, px: number) => {
      const found = bound(id)
      if (found && typeof found.value === 'number') {
        if (found.variable.unitHint === 'rem') return { value: found.value, unit: 'rem' }
        if (!found.variable.unitHint || found.variable.unitHint === 'px') return { value: found.value, unit: 'px' }
      }
      return { value: px, unit: 'px' }
    }
    const isDimension = (variable: IModelVariable | undefined) =>
      !!variable && variable.resolvedType === 'FLOAT' && (variable.unitHint === 'px' || variable.unitHint === 'rem')
    const family = bound(b.fontFamily)
    const weight = bound(b.fontWeight)
    const size = bound(b.fontSize)
    const fontSizePx =
      size && typeof size.value === 'number' && (!size.variable.unitHint || size.variable.unitHint === 'px')
        ? size.value
        : text.fontSize
    const value: Record<string, unknown> = {
      fontFamily: typeof family?.value === 'string' ? family.value : text.fontFamily,
      fontSize: dimensionOf(b.fontSize, text.fontSize),
      letterSpacing:
        text.letterSpacing.unit === 'PERCENT' && !b.letterSpacing
          ? { value: round((fontSizePx * text.letterSpacing.value) / 100), unit: 'px' }
          : dimensionOf(b.letterSpacing, text.letterSpacing.value),
    }
    const fontWeight = typeof weight?.value === 'number' ? weight.value : text.fontWeight
    if (fontWeight !== null) value.fontWeight = fontWeight
    if (text.lineHeight.unit === 'PERCENT') value.lineHeight = round(text.lineHeight.value / 100)
    else if (text.lineHeight.unit === 'PIXELS' && fontSizePx > 0)
      value.lineHeight = round(text.lineHeight.value / fontSizePx)
    const aliases: Partial<Record<string, string>> = {}
    if (family?.variable.resolvedType === 'STRING') aliases.fontFamily = family.variable.id
    if (isDimension(size?.variable)) aliases.fontSize = b.fontSize
    if (weight?.variable.resolvedType === 'FLOAT' && value.fontWeight !== undefined)
      aliases.fontWeight = weight.variable.id
    if (isDimension(bound(b.letterSpacing)?.variable)) aliases.letterSpacing = b.letterSpacing
    return { value, aliases }
  }

  /** One name as a valid CSS custom property / SCSS variable; valid names stay as they are. */
  static sanitizeName(prefix: '--' | '$', name: string): string {
    const prefixed = name.startsWith(prefix)
    const body = prefixed ? name.slice(prefix.length) : name
    if (prefixed && VALID_BODY.test(body)) return name
    const clean = body.replace(INVALID_RUN, '-').replace(/-{2,}/g, '-').replace(/-+$/, '')
    return `${prefix}${clean || 'token'}`
  }

  /** Cleans every name; a cleaned name that is taken gets `-2`, `-3` … (in the order of the original names). */
  static sanitize(prefix: '--' | '$', entries: IVariableEntry[]): IVariableEntry[] {
    const used = new Set<string>()
    const invalid = new Set<string>()
    for (const entry of entries) {
      if (ExportSourceBuilder.sanitizeName(prefix, entry.name) === entry.name) used.add(entry.name)
      else invalid.add(entry.name)
    }
    if (!invalid.size) return entries
    const renamed = new Map<string, string>()
    for (const original of [...invalid].sort(compare)) {
      const base = ExportSourceBuilder.sanitizeName(prefix, original)
      let name = base
      for (let n = 2; used.has(name); n++) name = `${base}-${n}`
      used.add(name)
      renamed.set(original, name)
    }
    return entries.map((entry) => {
      const name = renamed.get(entry.name)
      return name ? { ...entry, name } : entry
    })
  }

  /** Names that are still the same (`a/b` and `a-b`): the later ones get `-2`, `-3` … */
  static dedupe(entries: IVariableEntry[]): IVariableEntry[] {
    const used = new Set<string>()
    return entries.map((entry) => {
      let name = entry.name
      for (let n = 2; used.has(name); n++) name = `${entry.name}-${n}`
      used.add(name)
      return name === entry.name ? entry : { ...entry, name }
    })
  }
}
