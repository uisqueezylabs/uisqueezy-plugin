/// <reference types="@figma/plugin-typings" />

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
  const hex = '#' + [r, g, b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('')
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

// ─── UISqueezy collection prefix'ini temizle ─────────────────────────────────

function stripProjectCollectionPrefix(collectionName: string, projectId: string): string | null {
  const legacyPrefix = `UISqueezy/${projectId}/`
  if (collectionName.startsWith(legacyPrefix)) {
    return collectionName.slice(legacyPrefix.length)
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
  return 'unknown'
}

// ─── Kullanıcı collection'ları için scope-based modül tespiti ────────────────
//
// Figma her variable'a "scopes" atar — bu alan variable'ın ne için
// tasarlandığını (köşe yarıçapı, boşluk, renk vb.) tanımlar.
// İsim veya adlandırma kuralına güvenmek yerine scopes önceliklidir.

type TokenGroup =
  | 'palette' | 'successColor' | 'warnColor' | 'infoColor' | 'errorColor'
  | 'typography' | 'radii' | 'spacing' | 'shadow' | 'size' | 'breakpoint' | 'zIndices'

const COLOR_FILL_SCOPES: VariableScope[] = [
  'ALL_FILLS', 'FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL', 'STROKE_COLOR', 'EFFECT_COLOR',
]

function classifyVariableByScope(
  variable: Variable,
  collectionName: string,
): TokenGroup | null {
  // Remote (başka dosyadan) veya yayınlamadan gizlenmiş → işleme
  if (variable.remote) return null
  if (variable.hiddenFromPublishing) return null
  // Boolean variable'lar hiçbir modüle eşlenemez
  if (variable.resolvedType === 'BOOLEAN') return null
  // VariableAlias (başka variable'a referans) — değeri yoktur → işleme
  const scopes = variable.scopes

  // ── Spesifik scope varsa doğrudan modüle yönlendir ───────────────────────
  if (scopes.includes('CORNER_RADIUS'))  return 'radii'
  if (scopes.includes('WIDTH_HEIGHT'))   return 'size'
  if (scopes.includes('GAP'))            return 'spacing'
  if (scopes.includes('FONT_FAMILY'))    return 'typography'
  if (scopes.includes('FONT_SIZE'))      return 'typography'
  if (scopes.includes('FONT_WEIGHT'))    return 'typography'
  if (scopes.includes('FONT_STYLE'))     return 'typography'
  if (scopes.includes('LINE_HEIGHT'))    return 'typography'
  if (scopes.includes('LETTER_SPACING')) return 'typography'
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

  // OPACITY, TEXT_CONTENT, STROKE_FLOAT, PARAGRAPH_* → eşlenemez
  return null
}

// ─── İsim bazlı fallback tespiti ─────────────────────────────────────────────

function classifyByName(
  variableName: string,
  collectionName: string,
  resolvedType: VariableResolvedDataType,
): TokenGroup | null {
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
): TokenGroup {
  const lower = `${collectionName} ${variableName}`.toLowerCase()
  if (/success|positive/.test(lower))           return 'successColor'
  if (/warn|warning/.test(lower))               return 'warnColor'
  if (/error|danger|destructive/.test(lower))   return 'errorColor'
  if (/\binfo\b|information/.test(lower))       return 'infoColor'
  return 'palette'
}

// ─── Pull payload tipi (backend'e gönderilecek) ───────────────────────────────

export interface ColorEntry {
  hex: string
  number: number
  hsl?: { h: number; s: number; l: number }
  sourceNumber?: number
  name?: string
  sourceName?: string
}

interface PullVariableItem {
  name: string
  value: string
  sourceName?: string
}

export interface PullPayload {
  palette:      ColorEntry[]
  successColor: ColorEntry[]
  warnColor:    ColorEntry[]
  infoColor:    ColorEntry[]
  errorColor:   ColorEntry[]
  typography: {
    fontFamilyBody:    string
    fontFamilyHeading: string
    base:              PullVariableItem[]
    fontSizeHeading:   PullVariableItem[]
    fontSizeBody:      PullVariableItem[]
    letterSpacing:     PullVariableItem[]
    lineHeight:        PullVariableItem[]
    customTokens:      PullVariableItem[]
  } | null
  radii:      PullVariableItem[]
  spacing:    PullVariableItem[]
  shadow:     PullVariableItem[]
  size:       PullVariableItem[]
  breakpoint: PullVariableItem[]
  zIndices:   PullVariableItem[]
}

// ─── Ana pull fonksiyonu — UISqueezy + kullanıcı collection'larını birleşik işler

export async function pullAllCollections(projectId: string): Promise<PullPayload> {
  const collections = await figma.variables.getLocalVariableCollectionsAsync()
  const allVariables = await figma.variables.getLocalVariablesAsync()

  const payload: PullPayload = {
    palette:      [],
    successColor: [],
    warnColor:    [],
    infoColor:    [],
    errorColor:   [],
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
    customTokens:      [] as PullVariableItem[],
  }
  let hasTypography = false

  // Kullanıcı collection'larındaki renk variable'ları için sıra numarası sayaçları.
  // UISqueezy variable'ları adında sayı taşır (örn. primary/500).
  // Kullanıcı variable'larında sayı olmayabilir → 100'er artarak atanır.
  const colorCounters: Record<string, number> = {
    palette: 0, successColor: 0, warnColor: 0, infoColor: 0, errorColor: 0,
  }

  for (const collection of collections) {
    const modeId = collection.modes[0].modeId
    const isUISqueezy = stripProjectCollectionPrefix(collection.name, projectId) !== null

    const vars = allVariables.filter(v => v.variableCollectionId === collection.id)

    for (const variable of vars) {
      const rawValue = variable.valuesByMode[modeId]
      if (rawValue === undefined || rawValue === null) continue

      // VariableAlias (başka variable'a referans) → değeri yok → skip
      if (typeof rawValue === 'object' && 'type' in rawValue && (rawValue as any).type === 'VARIABLE_ALIAS') continue

      let group: string

      if (isUISqueezy) {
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

      // ─── COLOR ────────────────────────────────────────────────────────────
      if (variable.resolvedType === 'COLOR') {
        let colorNumber: number

        if (isUISqueezy) {
          // UISqueezy convention: adın son parçası sayıdır (örn. "primary/500")
          const parts = cleanName.split('/')
          const parsed = parseInt(parts[parts.length - 1])
          if (isNaN(parsed)) continue
          colorNumber = parsed
        } else {
          // Kullanıcı variable'ı: adda sayı varsa kullan, yoksa sıralı ata
          const parts = cleanName.split('/')
          const parsed = parseInt(parts[parts.length - 1])
          if (!isNaN(parsed)) {
            colorNumber = parsed
          } else {
            colorCounters[group] = (colorCounters[group] ?? 0) + 100
            colorNumber = colorCounters[group]!
          }
        }

        const entry = {
          ...figmaColorToEntry(rawValue as RGB, colorNumber),
          sourceNumber: isUISqueezy ? readSourceNumber(variable) : undefined,
          name: cleanName,
          sourceName,
        }

        if (group === 'palette')           payload.palette.push(entry)
        else if (group === 'successColor') payload.successColor.push(entry)
        else if (group === 'warnColor')    payload.warnColor.push(entry)
        else if (group === 'infoColor')    payload.infoColor.push(entry)
        else if (group === 'errorColor')   payload.errorColor.push(entry)
      }

      // ─── FLOAT ────────────────────────────────────────────────────────────
      else if (variable.resolvedType === 'FLOAT') {
        const value = floatToCssValue(cleanName, rawValue as number)
        const item = { name: cleanName, value, sourceName }

        if (group === 'radii')           payload.radii.push(item)
        else if (group === 'spacing')    payload.spacing.push(item)
        else if (group === 'size')       payload.size.push(item)
        else if (group === 'breakpoint') payload.breakpoint.push(item)
        else if (group === 'zIndices') {
          // zIndices FLOAT olabilir — CSS number string olarak saklanır
          payload.zIndices.push({ name: cleanName, value: String(Math.round(rawValue as number)), sourceName })
        }
        else if (group === 'typography') {
          hasTypography = true
          const lower = identityName.toLowerCase()
          if (lower.includes('font-size-heading') || (lower.includes('font-size') && lower.includes('heading')))
            typo.fontSizeHeading.push(item)
          else if (lower.includes('font-size-body') || (lower.includes('font-size') && lower.includes('body')))
            typo.fontSizeBody.push(item)
          else if (lower.includes('letter-spacing') || lower.includes('letter spacing'))
            typo.letterSpacing.push(item)
          else if (lower.includes('line-height') || lower.includes('line height'))
            typo.lineHeight.push(item)
          else
            typo.base.push(item)
        }
      }

      // ─── STRING ───────────────────────────────────────────────────────────
      else if (variable.resolvedType === 'STRING') {
        const value = rawValue as string
        const item = { name: cleanName, value, sourceName }

        if (group === 'shadow')          payload.shadow.push(item)
        else if (group === 'zIndices')   payload.zIndices.push(item)
        else if (group === 'typography') {
          hasTypography = true
          const lower = identityName.toLowerCase()
          if (lower.includes('body'))         typo.fontFamilyBody    = value
          else if (lower.includes('heading')) typo.fontFamilyHeading = value
          else                                typo.base.push({ name: cleanName, value: value, sourceName })
        }
      }
    }
  }

  if (hasTypography) {
    payload.typography = typo
  }

  // Renk gruplarını shade numarasına göre sırala
  const colorKeys = ['palette', 'successColor', 'warnColor', 'infoColor', 'errorColor'] as const
  for (const key of colorKeys) {
    payload[key].sort((a, b) => a.number - b.number)
  }

  return payload
}

// Geriye dönük uyumluluk — eski çağrılar için alias
/** @deprecated pullAllCollections kullan */
export const pullFromFigma = pullAllCollections

// ─── Backend'e push ───────────────────────────────────────────────────────────

async function pushPullPayload(
  baseUrl: string,
  projectId: string,
  payload: PullPayload,
  headers: Record<string, string>,
  endpoint = `/api/v1/figma/pull/${projectId}`,
): Promise<void> {
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Unknown error' }))
    throw new Error(err?.message ?? `HTTP ${res.status}`)
  }
}

function countPayloadVariables(payload: PullPayload): number {
  return (
    payload.palette.length + payload.successColor.length +
    payload.warnColor.length + payload.infoColor.length +
    payload.errorColor.length + payload.radii.length +
    payload.spacing.length + payload.shadow.length +
    payload.size.length + payload.breakpoint.length +
    payload.zIndices.length +
    (payload.typography
      ? 2 + payload.typography.base.length + payload.typography.fontSizeHeading.length +
        payload.typography.fontSizeBody.length + payload.typography.letterSpacing.length +
        payload.typography.lineHeight.length
      : 0)
  )
}

export async function pullAndPushToBackend(
  apiKey: string | undefined,
  projectId: string,
  baseUrl: string,
): Promise<number> {
  if (!apiKey) throw new Error('Please sign in to UISqueezy first.')

  sendToUI({ type: 'progress', message: 'Reading Figma variables...' })

  const payload = await pullAllCollections(projectId)
  const totalCount = countPayloadVariables(payload)

  if (totalCount === 0) {
    throw new Error('No variables found in this Figma file. Add some variables or run "Sync to Figma" first.')
  }

  sendToUI({ type: 'progress', message: `Sending ${totalCount} variables to UISqueezy...` })

  await pushPullPayload(baseUrl, projectId, payload, { 'x-api-key': apiKey })

  return totalCount
}

export async function pullAndPushToBackendAuthenticated(
  accessToken: string,
  projectId: string,
  baseUrl: string,
): Promise<number> {
  sendToUI({ type: 'progress', message: 'Reading Figma variables...' })

  const payload = await pullAllCollections(projectId)
  const totalCount = countPayloadVariables(payload)

  if (totalCount === 0) {
    throw new Error('No variables found in this Figma file. Add some variables or run "Sync to Figma" first.')
  }

  sendToUI({ type: 'progress', message: `Sending ${totalCount} variables to UISqueezy...` })

  await pushPullPayload(
    baseUrl,
    projectId,
    payload,
    { Authorization: `Bearer ${accessToken}` },
    `/api/v1/plugin/pull/${projectId}`,
  )

  return totalCount
}
