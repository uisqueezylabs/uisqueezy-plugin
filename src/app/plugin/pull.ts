/// <reference types="@figma/plugin-typings" />

import type { FigmaPullCollection, FigmaVariableFields } from '../../contract'
import { readPullFormat } from './plugin-data'
import {
  MAX_PULL_BODY_BYTES,
  PULL_TOO_LARGE_MESSAGE,
  createModeContext,
  figmaFieldsFor,
  figmaVariableSource,
  isVariableAlias,
  resolveAliasInMode,
  toPullCollection,
  utf8ByteLength,
  type ModeContext,
  type ValueFormatter,
  type VariableSource,
} from './pull-v2'
import { sendToUI } from './utils'

// ─── Figma COLOR değerinden ColorEntry üret ───────────────────────────────────

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === r)      h = ((g - b) / d + (g < b ? 6 : 0)) / 6
  else if (max === g) h = ((b - r) / d + 2) / 6
  else                h = ((r - g) / d + 4) / 6
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

function figmaColorToEntry(color: RGB | RGBA, number: number): ColorEntry {
  const r = (color as RGB).r
  const g = (color as RGB).g
  const b = (color as RGB).b
  // VariableValue tipi RGB | RGBA içerir — alpha kanalı varsa 8 haneli hex (#RRGGBBAA) üret.
  // Alpha kanalı yoksa veya 1 ise standart 6 haneli hex kullan.
  const a = 'a' in color ? (color as RGBA).a : 1
  const toHex = (v: number) => Math.round(v * 255).toString(16).padStart(2, '0')
  const hex = a < 1
    ? '#' + [r, g, b].map(toHex).join('') + toHex(a)
    : '#' + [r, g, b].map(toHex).join('')
  const hsl = rgbToHsl(r, g, b)
  return { hex, number, hsl }
}

const SOURCE_NAME_KEY = 'sourceName'
const SOURCE_NUMBER_KEY = 'sourceNumber'

function readSourceName(variable: Variable): string | undefined {
  const value = variable.getPluginData(SOURCE_NAME_KEY)
  return value || undefined
}

function readSourceNumber(variable: Variable): number | undefined {
  const value = variable.getPluginData(SOURCE_NUMBER_KEY)
  if (!value) return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

// ─── Variable adından collection prefix'ini temizle ──────────────────────────

function stripCollectionPrefix(name: string): string {
  const slashIndex = name.indexOf('/')
  if (slashIndex === -1) return name
  return name.slice(slashIndex + 1)
}

// ─── Figma float değerini CSS string'e çevir ─────────────────────────────────

function floatToCssValue(cleanName: string, value: number): string {
  const rounded = parseFloat(value.toFixed(4))
  const lower = cleanName.toLowerCase()

  if (lower.includes('letter-spacing')) return `${rounded}em`
  if (lower.includes('line-height'))    return `${rounded}`
  return `${rounded}px`
}

function isFigmaColor(value: VariableValue): value is RGB | RGBA {
  return typeof value === 'object' && value !== null && 'r' in value && 'g' in value && 'b' in value
}

/**
 * FLOAT → payload string. A variable written by push v2 carries its pull format in pluginData;
 * otherwise the name decides (v1 behaviour), and z-indices are whole numbers.
 */
function formatFloatValue(variable: Variable, cleanName: string, group: string, value: number): string {
  const rounded = parseFloat(value.toFixed(4))
  const pullFormat = readPullFormat(variable)
  if (pullFormat === 'px') return `${rounded}px`
  if (pullFormat === 'number') return String(rounded)
  if (group === 'zIndices') return String(Math.round(value))
  return floatToCssValue(cleanName, value)
}

// ─── UISqueezy collection prefix'ini temizle ─────────────────────────────────

function stripProjectCollectionPrefix(collectionName: string, projectId: string): string | null {
  const shortIdSuffix = `(${projectId.slice(0, 8)})`

  const legacyPrefix = `UISqueezy/${projectId}/`
  if (collectionName.startsWith(legacyPrefix)) {
    return collectionName.slice(legacyPrefix.length)
  }

  if (collectionName.startsWith('UISqueezy - ') && collectionName.endsWith(shortIdSuffix)) {
    return ''
  }

  const shortIdMarker = `(${projectId.slice(0, 8)}) - `
  const markerIndex = collectionName.indexOf(shortIdMarker)
  if (collectionName.startsWith('UISqueezy - ') && markerIndex !== -1) {
    return collectionName.slice(markerIndex + shortIdMarker.length)
  }

  const dottedShortIdMarker = `(${projectId.slice(0, 8)}) · `
  const dottedMarkerIndex = collectionName.indexOf(dottedShortIdMarker)
  if (collectionName.startsWith('UISqueezy · ') && dottedMarkerIndex !== -1) {
    return collectionName.slice(dottedMarkerIndex + dottedShortIdMarker.length)
  }

  return null
}

// ─── UISqueezy collection adından token grubunu belirle ───────────────────────

function collectionToGroup(collectionName: string, projectId: string): string {
  const scopedName = stripProjectCollectionPrefix(collectionName, projectId)
  if (!scopedName) return 'unknown'

  const lower = scopedName.toLowerCase()
  if (lower === 'primary')       return 'palette'
  if (lower === 'success')       return 'successColor'
  if (lower === 'warning')       return 'warnColor'
  if (lower === 'info')          return 'infoColor'
  if (lower === 'error')         return 'errorColor'
  if (lower === 'typography')    return 'typography'
  if (lower === 'border radius') return 'radii'
  if (lower === 'spacing')       return 'spacing'
  if (lower === 'shadow')        return 'shadow'
  if (lower === 'size')          return 'size'
  if (lower === 'breakpoint')    return 'breakpoint'
  if (lower === 'z-indices')     return 'zIndices'
  // Bilinmeyen UISqueezy collection'ları → isimli renk grubu (magenta, lime, vb.)
  return `colorGroup:${lower}`
}

// ─── Kullanıcı collection'ları için scope-based modül tespiti ────────────────
//
// Figma her variable'a "scopes" atar — bu alan variable'ın ne için
// tasarlandığını (köşe yarıçapı, boşluk, renk vb.) tanımlar.
// İsim veya adlandırma kuralına güvenmek yerine scopes önceliklidir.

type TokenGroup =
  | 'palette' | 'successColor' | 'warnColor' | 'infoColor' | 'errorColor'
  | 'typography' | 'radii' | 'spacing' | 'shadow' | 'size' | 'breakpoint' | 'zIndices'

type ResolvedTokenGroup = TokenGroup | `colorGroup:${string}`

const COLOR_FILL_SCOPES: VariableScope[] = [
  'ALL_FILLS', 'FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL', 'STROKE_COLOR', 'EFFECT_COLOR',
]

function classifyVariableByScope(
  variable: Variable,
  collectionName: string,
): ResolvedTokenGroup | null {
  // Remote (başka dosyadan) → işleme
  // hiddenFromPublishing yalnızca Figma kütüphane yayınlamasını etkiler,
  // Plugin API erişimini ENGELLEMEZ — bu filtre kaldırıldı.
  if (variable.remote) return null
  // Boolean variable'lar hiçbir modüle eşlenemez
  if (variable.resolvedType === 'BOOLEAN') return null
  // VariableAlias (başka variable'a referans) — değeri yoktur → işleme
  const scopes = variable.scopes

  // ── Spesifik scope varsa doğrudan modüle yönlendir ───────────────────────
  // NOT: GAP, WIDTH_HEIGHT'tan ÖNCE kontrol edilir.
  // Üretim Figma dosyalarında spacing token'ları ['WIDTH_HEIGHT', 'GAP'] içerebilir;
  // GAP önceliği spacing'in 'size'a yanlış yönlendirilmesini önler.
  if (scopes.includes('CORNER_RADIUS'))    return 'radii'
  if (scopes.includes('GAP'))              return 'spacing'
  if (scopes.includes('WIDTH_HEIGHT'))     return 'size'
  if (scopes.includes('FONT_FAMILY'))      return 'typography'
  if (scopes.includes('FONT_SIZE'))        return 'typography'
  if (scopes.includes('FONT_WEIGHT'))      return 'typography'
  if (scopes.includes('FONT_STYLE'))       return 'typography'
  if (scopes.includes('LINE_HEIGHT'))      return 'typography'
  if (scopes.includes('LETTER_SPACING'))   return 'typography'
  if (scopes.includes('PARAGRAPH_SPACING')) return 'typography'
  if (scopes.includes('PARAGRAPH_INDENT')) return 'typography'
  if (scopes.some(s => COLOR_FILL_SCOPES.includes(s as VariableScope))) {
    return detectColorGroup(variable.name, collectionName)
  }
  if (scopes.includes('EFFECT_FLOAT'))   return 'shadow'

  // ── ALL_SCOPES veya scope yoksa → isim bazlı fallback ────────────────────
  if (scopes.includes('ALL_SCOPES') || scopes.length === 0) {
    // COLOR tipi her zaman renk modülüne gider
    if (variable.resolvedType === 'COLOR') {
      return detectColorGroup(variable.name, collectionName)
    }
    return classifyByName(variable.name, collectionName, variable.resolvedType)
  }

  // OPACITY, TEXT_CONTENT, STROKE_FLOAT → eşlenemez
  return null
}

// ─── İsim bazlı fallback tespiti ─────────────────────────────────────────────

function classifyByName(
  variableName: string,
  collectionName: string,
  resolvedType: VariableResolvedDataType,
): ResolvedTokenGroup | null {
  const lower = `${collectionName} ${variableName}`.toLowerCase()

  if (resolvedType === 'FLOAT') {
    if (/spacing|margin|padding|\bgap\b|space/.test(lower)) return 'spacing'
    if (/radius|radii|rounded|corner/.test(lower))          return 'radii'
    if (/breakpoint|screen|viewport|responsive/.test(lower)) return 'breakpoint'
    if (/\bsize\b|dimension|\bwidth\b|\bheight\b/.test(lower)) return 'size'
    if (/z.?index|zindex|\blayer\b|depth/.test(lower))      return 'zIndices'
    if (/font.?size|text.?size/.test(lower))                 return 'typography'
    if (/line.?height/.test(lower))                          return 'typography'
    if (/letter.?spacing/.test(lower))                       return 'typography'
  }

  if (resolvedType === 'STRING') {
    if (/shadow|elevation/.test(lower))                      return 'shadow'
    if (/font.?family|typeface/.test(lower))                 return 'typography'
    if (/font|typo|typography|\btext\b|\btype\b/.test(lower)) return 'typography'
  }

  return null
}

// ─── Renk alt grubu tespiti (palette / success / warn / info / error) ─────────

function detectColorGroup(
  variableName: string,
  collectionName: string,
): ResolvedTokenGroup {
  const lower = `${collectionName} ${variableName}`.toLowerCase()
  const pathParts = variableName.toLowerCase().split('/').filter(Boolean)
  const coreIndex = pathParts[0] === 'color' && pathParts[1] === 'core' ? 2 : -1
  const family = coreIndex === -1 ? null : pathParts[coreIndex]

  if (family) {
    if (family === 'primary') return 'palette'
    if (family === 'success') return 'successColor'
    if (family === 'warning' || family === 'warn') return 'warnColor'
    if (family === 'info') return 'infoColor'
    if (family === 'error') return 'errorColor'
    return `colorGroup:${family}`
  }

  if (/success|positive/.test(lower))           return 'successColor'
  if (/warn|warning/.test(lower))               return 'warnColor'
  if (/error|danger|destructive/.test(lower))   return 'errorColor'
  if (/\binfo\b|information/.test(lower))       return 'infoColor'
  return 'palette'
}

// ─── Pull payload tipi (backend'e gönderilecek) ───────────────────────────────

export interface ColorEntry extends FigmaVariableFields {
  hex: string
  number: number
  hsl: { h: number; s: number; l: number }
  sourceNumber?: number
  name?: string
  sourceName?: string
}

interface PullVariableItem extends FigmaVariableFields {
  name: string
  value: string
  sourceName?: string
}

type FigmaCollectionTokenModule =
  | 'color'
  | 'typography'
  | 'spacing'
  | 'size'
  | 'radii'
  | 'shadow'
  | 'breakpoint'
  | 'zIndex'

interface FigmaCollectionVariablePayload {
  id: string
  figmaVariableId: string
  name: string
  value: string | null
  module: FigmaCollectionTokenModule
  resolvedType: VariableResolvedDataType
  scopes: VariableScope[]
  modeId: string
  alias?: Record<string, unknown> | null
  linkedToken?: Record<string, unknown> | null
  metadata?: Record<string, unknown> | null
}

interface FigmaCollectionPayload {
  id: string
  figmaCollectionId: string
  name: string
  defaultModeId: string
  modes: Array<{ id: string; name: string }>
  variables: FigmaCollectionVariablePayload[]
  metadata?: Record<string, unknown> | null
}

export interface PullPayload {
  /** Pull v2: Figma ids and per-mode values on every item (figma-pull-contract.md). */
  schemaVersion: 2
  /** Collections and modes of the items in this payload. */
  collections: FigmaPullCollection[]
  figmaCollections: FigmaCollectionPayload[]
  palette:      ColorEntry[]
  successColor: ColorEntry[]
  warnColor:    ColorEntry[]
  infoColor:    ColorEntry[]
  errorColor:   ColorEntry[]
  /** Kullanıcı tanımlı isimli renk grupları — magenta, lime, neutral vb.
   *  Her anahtar Figma variable yolundan çıkarılan aile adıdır. */
  colorGroups:  Record<string, ColorEntry[]>
  typography: {
    fontFamilyBody:    string
    fontFamilyHeading: string
    base:              PullVariableItem[]
    fontSizeHeading:   PullVariableItem[]
    fontSizeBody:      PullVariableItem[]
    letterSpacing:     PullVariableItem[]
    lineHeight:        PullVariableItem[]
    fontWeight:        PullVariableItem[]
    fontFamilyList:    PullVariableItem[]
    paragraphSpacing:  PullVariableItem[]
    customTokens:      PullVariableItem[]
  } | null
  radii:      PullVariableItem[]
  spacing:    PullVariableItem[]
  shadow:     PullVariableItem[]
  size:       PullVariableItem[]
  breakpoint: PullVariableItem[]
  zIndices:   PullVariableItem[]
}

function tokenGroupToCollectionModule(group: string): FigmaCollectionTokenModule | null {
  if (
    group === 'palette' ||
    group === 'successColor' ||
    group === 'warnColor' ||
    group === 'infoColor' ||
    group === 'errorColor' ||
    group.startsWith('colorGroup:')
  ) {
    return 'color'
  }

  if (group === 'typography') return 'typography'
  if (group === 'radii') return 'radii'
  if (group === 'spacing') return 'spacing'
  if (group === 'shadow') return 'shadow'
  if (group === 'size') return 'size'
  if (group === 'breakpoint') return 'breakpoint'
  if (group === 'zIndices') return 'zIndex'
  return null
}

function stringifyCollectionValue(
  variable: Variable,
  value: VariableValue,
  module: FigmaCollectionTokenModule,
): string | null {
  if (variable.resolvedType === 'COLOR') {
    return figmaColorToEntry(value as RGB | RGBA, 0).hex
  }

  if (variable.resolvedType === 'FLOAT') {
    if (typeof value !== 'number') return null
    if (module === 'zIndex') return String(Math.round(value))
    return floatToCssValue(variable.name, value)
  }

  if (variable.resolvedType === 'STRING') {
    return typeof value === 'string' ? value : null
  }

  return null
}

async function buildFigmaCollectionSnapshots(
  projectId: string,
  collections: VariableCollection[],
  allVariables: Variable[],
  modeContext: ModeContext,
): Promise<FigmaCollectionPayload[]> {
  const snapshots: FigmaCollectionPayload[] = []

  for (const collection of collections) {
    const modeId = collection.defaultModeId
    const scopedCollectionName = stripProjectCollectionPrefix(collection.name, projectId)
    const isUISqueezy = scopedCollectionName !== null
    const variables = allVariables.filter(v => v.variableCollectionId === collection.id)
    const snapshotVariables: FigmaCollectionVariablePayload[] = []

    for (const variable of variables) {
      let rawValue = variable.valuesByMode[modeId] as VariableValue
      if (rawValue === undefined || rawValue === null) continue

      const alias = isVariableAlias(rawValue) ? rawValue : null
      let linkedToken: Record<string, unknown> | null = null

      if (alias) {
        const targetVar = await modeContext.source.getVariableById(alias.id)
        linkedToken = targetVar
          ? {
              figmaVariableId: targetVar.id,
              name: targetVar.name,
              collectionId: targetVar.variableCollectionId,
              resolvedType: targetVar.resolvedType,
            }
          : { figmaVariableId: alias.id }

        const resolved = await resolveAliasInMode(alias, collection.id, modeId, modeContext)
        if (resolved === null) continue
        rawValue = resolved
      }

      const group = isUISqueezy && scopedCollectionName
        ? collectionToGroup(collection.name, projectId)
        : (classifyVariableByScope(variable, collection.name) ?? 'unknown')
      const module = tokenGroupToCollectionModule(group)
      if (!module) continue

      const value = stringifyCollectionValue(variable, rawValue, module)
      if (value === null) continue

      snapshotVariables.push({
        id: variable.id,
        figmaVariableId: variable.id,
        name: variable.name,
        value,
        module,
        resolvedType: variable.resolvedType,
        scopes: [...variable.scopes],
        modeId,
        alias: alias ? { figmaVariableId: alias.id } : null,
        linkedToken,
        metadata: {
          collectionName: collection.name,
          group,
          isUISqueezyManaged: isUISqueezy,
          sourceName: isUISqueezy ? readSourceName(variable) : undefined,
          sourceNumber: isUISqueezy ? readSourceNumber(variable) : undefined,
        },
      })
    }

    snapshots.push({
      id: collection.id,
      figmaCollectionId: collection.id,
      name: collection.name,
      defaultModeId: collection.defaultModeId,
      modes: collection.modes.map(mode => ({ id: mode.modeId, name: mode.name })),
      variables: snapshotVariables,
      metadata: {
        hiddenFromPublishing: collection.hiddenFromPublishing,
        variableCount: variables.length,
      },
    })
  }

  return snapshots
}

// ─── Ana pull fonksiyonu — UISqueezy + kullanıcı collection'larını birleşik işler

export async function pullAllCollections(projectId: string, source?: VariableSource): Promise<PullPayload> {
  const variableSource = source ?? await figmaVariableSource()
  const collections = variableSource.collections
  const allVariables = variableSource.variables
  const modeContext = createModeContext(variableSource)

  const payload: PullPayload = {
    schemaVersion: 2,
    collections:  [],
    figmaCollections: [],
    palette:      [],
    successColor: [],
    warnColor:    [],
    infoColor:    [],
    errorColor:   [],
    colorGroups:  {},
    typography:   null,
    radii:        [],
    spacing:      [],
    shadow:       [],
    size:         [],
    breakpoint:   [],
    zIndices:     [],
  }

  const typo = {
    fontFamilyBody:    '',
    fontFamilyHeading: '',
    base:              [] as PullVariableItem[],
    fontSizeHeading:   [] as PullVariableItem[],
    fontSizeBody:      [] as PullVariableItem[],
    letterSpacing:     [] as PullVariableItem[],
    lineHeight:        [] as PullVariableItem[],
    fontWeight:        [] as PullVariableItem[],
    fontFamilyList:    [] as PullVariableItem[],
    paragraphSpacing:  [] as PullVariableItem[],
    customTokens:      [] as PullVariableItem[],
  }
  let hasTypography = false

  // Kullanıcı collection'larındaki renk variable'ları için sıra numarası sayaçları.
  // UISqueezy variable'ları adında sayı taşır (örn. primary/500).
  // Kullanıcı variable'larında sayı olmayabilir → 100'er artarak atanır.
  const colorCounters: Record<string, number> = {
    palette: 0, successColor: 0, warnColor: 0, infoColor: 0, errorColor: 0,
  }

  payload.figmaCollections = await buildFigmaCollectionSnapshots(
    projectId,
    collections,
    allVariables,
    modeContext,
  )

  for (const collection of collections) {
    // modes[0] yerine defaultModeId — Figma API resmi önerisi
    const modeId = collection.defaultModeId
    const scopedCollectionName = stripProjectCollectionPrefix(collection.name, projectId)
    const isUISqueezy = scopedCollectionName !== null

    const vars = allVariables.filter(v => v.variableCollectionId === collection.id)

    for (const variable of vars) {
      let rawValue = variable.valuesByMode[modeId] as VariableValue
      if (rawValue === undefined || rawValue === null) continue

      // VariableAlias (başka variable'a referans) → zinciri takip et
      // Önceki yaklaşım bu değerleri sessizce atlıyordu; artık gerçek değer çözümlenir.
      if (isVariableAlias(rawValue)) {
        const resolved = await resolveAliasInMode(rawValue, collection.id, modeId, modeContext)
        if (resolved === null) continue  // çözümlenemedi (remote/döngüsel)
        rawValue = resolved
      }

      let group: string

      if (isUISqueezy && scopedCollectionName) {
        // UISqueezy collection'ları → mevcut adlandırma bazlı eşleştirme
        group = collectionToGroup(collection.name, projectId)
      } else {
        // Kullanıcı collection'ları → scope-first detection
        const detected = classifyVariableByScope(variable, collection.name)
        group = detected ?? 'unknown'
      }

      if (group === 'unknown') continue

      const cleanName = variable.name
      // sourceName/sourceNumber yalnızca UISqueezy managed variable'larda anlamlıdır
      const sourceName = isUISqueezy ? readSourceName(variable) : undefined
      const identityName = sourceName || cleanName

      // Pull v2: Figma identity and the value in every mode, in the same format as `value`.
      const formatValue: ValueFormatter = variable.resolvedType === 'COLOR'
        ? raw => (isFigmaColor(raw) ? figmaColorToEntry(raw, 0).hex : null)
        : variable.resolvedType === 'FLOAT'
        ? raw => (typeof raw === 'number' ? formatFloatValue(variable, cleanName, group, raw) : null)
        : raw => (typeof raw === 'string' ? raw : null)
      const fields = await figmaFieldsFor(variable, collection, formatValue, modeContext)

      // ─── COLOR ────────────────────────────────────────────────────────────
      if (variable.resolvedType === 'COLOR') {
        let colorNumber: number
        // Kullanıcı collection'larındaki palette renkleri için aile adı:
        // "color/core/magenta/10" → "magenta", "color/core/neutral/80" → "neutral"
        let colorFamilyName: string | null = null

        if (isUISqueezy) {
          // UISqueezy convention: adın son parçası sayıdır (örn. "primary/500" veya "10")
          // colorGroup:* → isimli renk grubu (Magenta, Lime vb.)
          if (group.startsWith('colorGroup:')) {
            colorFamilyName = group.slice('colorGroup:'.length)
          }
          const parts = cleanName.split('/')
          const parsed = parseInt(parts[parts.length - 1])
          if (isNaN(parsed)) continue
          colorNumber = parsed
        } else {
          const parts = cleanName.split('/')
          const lastPart = parts[parts.length - 1]
          const parsed = parseInt(lastPart)

          if (group === 'palette') {
            // Semantik olmayan kullanıcı rengi → aile adını yoldan çıkar
            // Yolun son sayısal olmayan kısmı renk ailesini belirtir.
            colorFamilyName = parts.length >= 2 ? parts[parts.length - 2] : 'palette'
            if (!isNaN(parsed)) {
              colorNumber = parsed
            } else {
              // İsimsel ton (örn. "base/white") → aile bazlı sayaç
              colorCounters[colorFamilyName] = (colorCounters[colorFamilyName] ?? 0) + 100
              colorNumber = colorCounters[colorFamilyName]!
            }
          } else {
            // "color/core/<aile>/<ton>" yolu isimli bir renk grubu verir (detectColorGroup);
            // aile adı atanmazsa öğe hiçbir diziye girmeden düşüyordu.
            if (group.startsWith('colorGroup:')) colorFamilyName = group.slice('colorGroup:'.length)
            // Semantik grup (successColor, errorColor, …) — eski davranış korunur
            if (!isNaN(parsed)) {
              colorNumber = parsed
            } else {
              colorCounters[group] = (colorCounters[group] ?? 0) + 100
              colorNumber = colorCounters[group]!
            }
          }
        }

        const entry = {
          ...figmaColorToEntry(rawValue as RGB | RGBA, colorNumber),
          sourceNumber: isUISqueezy ? readSourceNumber(variable) : undefined,
          name: cleanName,
          sourceName,
          ...fields,
        }

        if (colorFamilyName !== null) {
          // Kullanıcı tanımlı isimli renk grubu
          if (!payload.colorGroups[colorFamilyName]) payload.colorGroups[colorFamilyName] = []
          payload.colorGroups[colorFamilyName].push(entry)
        } else if (group === 'palette')           payload.palette.push(entry)
        else if (group === 'successColor') payload.successColor.push(entry)
        else if (group === 'warnColor')    payload.warnColor.push(entry)
        else if (group === 'infoColor')    payload.infoColor.push(entry)
        else if (group === 'errorColor')   payload.errorColor.push(entry)
      }

      // ─── FLOAT ────────────────────────────────────────────────────────────
      else if (variable.resolvedType === 'FLOAT') {
        const value = formatFloatValue(variable, cleanName, group, rawValue as number)
        const item = { name: cleanName, value, sourceName, ...fields }

        if (group === 'radii')           payload.radii.push(item)
        else if (group === 'spacing')    payload.spacing.push(item)
        else if (group === 'size')       payload.size.push(item)
        else if (group === 'breakpoint') payload.breakpoint.push(item)
        else if (group === 'zIndices') {
          // zIndices FLOAT olabilir — CSS number string olarak saklanır
          payload.zIndices.push(item)
        }
        else if (group === 'typography') {
          hasTypography = true
          const lower = identityName.toLowerCase()
          const scopes = variable.scopes

          // Scope-first routing — isim kalıplarına güvenmek yerine Figma scope'u önceliklidir.
          // FONT_SIZE scope'lu variable'lar heading/title kelimesi içermedikçe fontSizeBody'ye gider.
          // LETTER_SPACING ve LINE_HEIGHT scope check'i isim bazlı fallback'e ek güvenlik sağlar.
          if (scopes.includes('FONT_SIZE')) {
            if (lower.includes('heading') || lower.includes('display') || lower.includes('title'))
              typo.fontSizeHeading.push(item)
            else
              typo.fontSizeBody.push(item)
          } else if (scopes.includes('LETTER_SPACING') || lower.includes('letter-spacing') || lower.includes('letter spacing')) {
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
      }

      // ─── STRING ───────────────────────────────────────────────────────────
      else if (variable.resolvedType === 'STRING') {
        const value = rawValue as string
        const item = { name: cleanName, value, sourceName, ...fields }

        if (group === 'shadow')          payload.shadow.push(item)
        else if (group === 'zIndices')   payload.zIndices.push(item)
        else if (group === 'typography') {
          hasTypography = true
          const lower = identityName.toLowerCase()
          const scopes = variable.scopes
          // body/heading önceliği — FONT_FAMILY scalar alanlarını doldurur
          if (lower.includes('body'))
            typo.fontFamilyBody = value
          else if (lower.includes('heading'))
            typo.fontFamilyHeading = value
          // Scope-first: font ağırlıkları ve font ailelerini ayrı dizilere yönlendir
          else if (scopes.includes('FONT_WEIGHT') || scopes.includes('FONT_STYLE'))
            typo.fontWeight.push(item)
          else if (scopes.includes('FONT_FAMILY'))
            typo.fontFamilyList.push(item)
          else
            typo.base.push(item)
        }
      }
    }
  }

  if (hasTypography) {
    payload.typography = typo
  }

  // ─── Deduplicate — UISqueezy + kullanıcı collection'larının aynı variable'ları
  // çift işlemesini önler (örn. UISqueezy Typography + kullanıcı font collection'ı
  // aynı LINE_HEIGHT/LETTER_SPACING token'larını iki kez gönderir).

  const dedupByName = (items: PullVariableItem[]): PullVariableItem[] => {
    const seen = new Set<string>()
    return items.filter(item => {
      if (seen.has(item.name)) return false
      seen.add(item.name)
      return true
    })
  }

  const dedupColors = (items: ColorEntry[]): ColorEntry[] => {
    // Shade numarası bazlı dedup — UISqueezy + kullanıcı collection çakışmasını önler.
    // Örn: "UISqueezy - pepsi - Magenta/10" ve "color/core/magenta/10" aynı shade → tek kayıt.
    // İsim bazlı dedup kullanıcı adı ("core/magenta/10") ile UISqueezy adı ("10")
    // farklı göründüğü için ikisini de geçirirdi.
    const seen = new Set<number>()
    return items.filter(item => {
      if (seen.has(item.number)) return false
      seen.add(item.number)
      return true
    })
  }

  payload.palette      = dedupColors(payload.palette)
  payload.successColor = dedupColors(payload.successColor)
  payload.warnColor    = dedupColors(payload.warnColor)
  payload.infoColor    = dedupColors(payload.infoColor)
  payload.errorColor   = dedupColors(payload.errorColor)
  for (const groupName of Object.keys(payload.colorGroups)) {
    payload.colorGroups[groupName] = dedupColors(payload.colorGroups[groupName])
  }

  payload.radii        = dedupByName(payload.radii)
  payload.spacing      = dedupByName(payload.spacing)
  payload.shadow       = dedupByName(payload.shadow)
  payload.size         = dedupByName(payload.size)
  payload.breakpoint   = dedupByName(payload.breakpoint)
  payload.zIndices     = dedupByName(payload.zIndices)

  if (payload.typography) {
    payload.typography.base             = dedupByName(payload.typography.base)
    payload.typography.fontSizeHeading  = dedupByName(payload.typography.fontSizeHeading)
    payload.typography.fontSizeBody     = dedupByName(payload.typography.fontSizeBody)
    payload.typography.letterSpacing    = dedupByName(payload.typography.letterSpacing)
    payload.typography.lineHeight       = dedupByName(payload.typography.lineHeight)
    payload.typography.fontWeight       = dedupByName(payload.typography.fontWeight)
    payload.typography.fontFamilyList   = dedupByName(payload.typography.fontFamilyList)
    payload.typography.paragraphSpacing = dedupByName(payload.typography.paragraphSpacing)
  }

  // Renk gruplarını shade numarasına göre sırala
  const colorKeys = ['palette', 'successColor', 'warnColor', 'infoColor', 'errorColor'] as const
  for (const key of colorKeys) {
    payload[key].sort((a, b) => a.number - b.number)
  }
  for (const groupName of Object.keys(payload.colorGroups)) {
    payload.colorGroups[groupName].sort((a, b) => a.number - b.number)
  }

  // Only the collections the remaining items live in: an unrelated multi-mode collection would
  // otherwise become a mode axis in UISqueezy.
  const usedCollectionIds = new Set(collectPayloadItems(payload).map(item => item.figmaCollectionId))
  payload.collections = collections
    .filter(collection => usedCollectionIds.has(collection.id))
    .map(toPullCollection)

  return payload
}

/** Every item of the payload (colors, module variables, typography), for counting and checks. */
export function collectPayloadItems(payload: PullPayload): FigmaVariableFields[] {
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

// Geriye dönük uyumluluk — eski çağrılar için alias
/** @deprecated pullAllCollections kullan */
export const pullFromFigma = pullAllCollections

function countPayloadVariables(payload: PullPayload): number {
  const colorGroupsCount = Object.values(payload.colorGroups).reduce((s, a) => s + a.length, 0)
  const collectionSnapshotCount = payload.figmaCollections.reduce((sum, collection) => {
    return sum + Math.max(collection.variables.length, collection.variables.length === 0 ? 1 : 0)
  }, 0)
  const legacyCount = (
    payload.palette.length + payload.successColor.length +
    payload.warnColor.length + payload.infoColor.length +
    payload.errorColor.length + colorGroupsCount + payload.radii.length +
    payload.spacing.length + payload.shadow.length +
    payload.size.length + payload.breakpoint.length +
    payload.zIndices.length +
    (payload.typography
      ? (payload.typography.fontFamilyBody ? 1 : 0) +
        (payload.typography.fontFamilyHeading ? 1 : 0) +
        payload.typography.base.length + payload.typography.fontSizeHeading.length +
        payload.typography.fontSizeBody.length + payload.typography.letterSpacing.length +
        payload.typography.lineHeight.length + payload.typography.fontWeight.length +
        payload.typography.fontFamilyList.length + payload.typography.paragraphSpacing.length
      : 0)
  )
  return Math.max(legacyCount, collectionSnapshotCount)
}

/**
 * Reads the Figma variables and hands the payload to `send`, which posts it to UISqueezy
 * (plugin session or legacy API key; see code.ts). Returns the number of variables sent and
 * whatever `send` returned (the pull response).
 */
export async function pullAndSend<T>(
  projectId: string,
  send: (payload: PullPayload) => Promise<T>,
  source?: VariableSource,
): Promise<{ count: number; response: T }> {
  sendToUI({ type: 'progress', message: 'Reading Figma variables...' })

  const payload = await pullAllCollections(projectId, source)
  const totalCount = countPayloadVariables(payload)

  if (totalCount === 0) {
    throw new Error('No variables found in this Figma file. Add some variables or run "Sync to Figma" first.')
  }

  // Checked here so the user gets a clear message instead of a 413 after the upload.
  if (utf8ByteLength(JSON.stringify(payload)) > MAX_PULL_BODY_BYTES) {
    throw new Error(PULL_TOO_LARGE_MESSAGE)
  }

  sendToUI({ type: 'progress', message: `Sending ${totalCount} variables to UISqueezy...` })
  const response = await send(payload)

  return { count: totalCount, response }
}
