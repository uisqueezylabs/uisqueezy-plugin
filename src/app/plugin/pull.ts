/// <reference types="@figma/plugin-typings" />

import { sendToUI } from './utils'

// ─── Figma COLOR değerinden ColorEntry üret ───────────────────────────────────

function figmaColorToEntry(color: RGB | RGBA, number: number): ColorEntry {
  const r = (color as RGB).r
  const g = (color as RGB).g
  const b = (color as RGB).b
  const hex = '#' + [r, g, b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('')
  return { hex, number }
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

// ─── Collection adına göre token grubunu belirle ──────────────────────────────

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

// ─── Pull payload tipi (backend'e gönderilecek) ───────────────────────────────

export interface ColorEntry {
  hex: string
  number: number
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

// ─── Ana pull fonksiyonu ──────────────────────────────────────────────────────

export async function pullFromFigma(projectId: string): Promise<PullPayload> {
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

  for (const collection of collections) {
    const group = collectionToGroup(collection.name, projectId)
    if (group === 'unknown') continue

    const modeId = collection.modes[0].modeId
    const vars = allVariables.filter(v => v.variableCollectionId === collection.id)

    for (const variable of vars) {
      const rawValue = variable.valuesByMode[modeId]
      if (rawValue === undefined) continue

      const cleanName = variable.name
      const sourceName = readSourceName(variable)
      const identityName = sourceName || cleanName

      // ─── COLOR ────────────────────────────────────────────────────────────
      if (variable.resolvedType === 'COLOR') {
        const parts = cleanName.split('/')
        const numberPart = parseInt(parts[parts.length - 1])
        if (isNaN(numberPart)) continue

        const entry = {
          ...figmaColorToEntry(rawValue as RGB, numberPart),
          sourceNumber: readSourceNumber(variable),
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

        if (group === 'radii')            payload.radii.push(item)
        else if (group === 'spacing')     payload.spacing.push(item)
        else if (group === 'size')        payload.size.push(item)
        else if (group === 'breakpoint')  payload.breakpoint.push(item)
        else if (group === 'typography') {
          hasTypography = true
          const lower = identityName.toLowerCase()
          if (lower.includes('font-size-heading'))      typo.fontSizeHeading.push(item)
          else if (lower.includes('font-size-body'))    typo.fontSizeBody.push(item)
          else if (lower.includes('letter-spacing'))    typo.letterSpacing.push(item)
          else if (lower.includes('line-height'))       typo.lineHeight.push(item)
          else                                          typo.base.push(item)
        }
      }

      // ─── STRING ───────────────────────────────────────────────────────────
      else if (variable.resolvedType === 'STRING') {
        const value = rawValue as string
        const item = { name: cleanName, value, sourceName }

        if (group === 'shadow')           payload.shadow.push(item)
        else if (group === 'zIndices')    payload.zIndices.push(item)
        else if (group === 'typography') {
          hasTypography = true
          const lower = identityName.toLowerCase()
          if (lower.includes('body'))         typo.fontFamilyBody = value
          else if (lower.includes('heading')) typo.fontFamilyHeading = value
        }
      }
    }
  }

  if (hasTypography) {
    payload.typography = typo
  }

  // Renk gruplarını sırala
  const colorKeys = ['palette', 'successColor', 'warnColor', 'infoColor', 'errorColor'] as const
  for (const key of colorKeys) {
    payload[key].sort((a, b) => a.number - b.number)
  }

  return payload
}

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

export async function pullAndPushToBackend(
  apiKey: string | undefined,
  projectId: string,
  baseUrl: string,
): Promise<number> {
  if (!apiKey) throw new Error('Please sign in to UISqueezy first.')

  sendToUI({ type: 'progress', message: 'Reading Figma variables...' })

  const payload = await pullFromFigma(projectId)

  const totalCount =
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

  if (totalCount === 0) {
    throw new Error('No UISqueezy variables found in this Figma file. Run "Sync to Figma" first.')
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

  const payload = await pullFromFigma(projectId)

  const totalCount =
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

  if (totalCount === 0) {
    throw new Error('No UISqueezy variables found in this Figma file. Run "Sync to Figma" first.')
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
