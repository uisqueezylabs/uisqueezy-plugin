/// <reference types="@figma/plugin-typings" />

import { sendToUI } from './utils'

// ─── Figma COLOR değerinden ColorEntry üret ───────────────────────────────────
// hsl backend'de korunur — plugin sadece hex ve number gönderir.

function figmaColorToEntry(color: RGB | RGBA, number: number): ColorEntry {
  const r = (color as RGB).r
  const g = (color as RGB).g
  const b = (color as RGB).b
  const hex = '#' + [r, g, b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('')
  return { hex, number }
}

// ─── Variable adından collection prefix'ini temizle ──────────────────────────
// "Typography/font-size-base" → "font-size-base"
// "Border Radius/radius-sm"   → "radius-sm"
// "font-size-base"            → "font-size-base" (prefix yoksa değişmez)

function stripCollectionPrefix(name: string): string {
  const slashIndex = name.indexOf('/')
  if (slashIndex === -1) return name
  return name.slice(slashIndex + 1)
}

// ─── Figma float değerini CSS string'e çevir ─────────────────────────────────
// Float precision sorununu önlemek için değeri 4 ondalığa yuvarla.

function floatToCssValue(cleanName: string, value: number): string {
  const rounded = parseFloat(value.toFixed(4))
  const lower = cleanName.toLowerCase()

  // Sıralama önemli — daha spesifik olanlar önce
  if (lower.includes('letter-spacing')) return `${rounded}em`
  if (lower.includes('line-height'))    return `${rounded}`
  if (lower.includes('font-size'))      return `${rounded}px`
  if (lower.includes('spacing'))        return `${rounded}px`
  if (lower.includes('radius'))         return `${rounded}px`
  if (lower.includes('base'))           return `${rounded}px`
  return `${rounded}px`
}

// ─── Collection adına göre token grubunu belirle ──────────────────────────────

function collectionToGroup(collectionName: string): string {
  const lower = collectionName.toLowerCase()
  if (lower === 'primary')       return 'palette'
  if (lower === 'success')       return 'successColor'
  if (lower === 'warning')       return 'warnColor'
  if (lower === 'info')          return 'infoColor'
  if (lower === 'error')         return 'errorColor'
  if (lower === 'typography')    return 'typography'
  if (lower === 'border radius') return 'radii'
  if (lower === 'spacing')       return 'spacing'
  return 'unknown'
}

// ─── Pull payload tipi (backend'e gönderilecek) ───────────────────────────────

export interface ColorEntry {
  hex: string
  number: number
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
    base:              { name: string; value: string }[]
    fontSizeHeading:   { name: string; value: string }[]
    fontSizeBody:      { name: string; value: string }[]
    letterSpacing:     { name: string; value: string }[]
    lineHeight:        { name: string; value: string }[]
  } | null
  radii:   { name: string; value: string }[]
  spacing: { name: string; value: string }[]
}

// ─── Ana pull fonksiyonu ──────────────────────────────────────────────────────

export function pullFromFigma(): PullPayload {
  const collections = figma.variables.getLocalVariableCollections()
  const allVariables = figma.variables.getLocalVariables()

  const payload: PullPayload = {
    palette:      [],
    successColor: [],
    warnColor:    [],
    infoColor:    [],
    errorColor:   [],
    typography:   null,
    radii:        [],
    spacing:      [],
  }

  const typo = {
    fontFamilyBody:    '',
    fontFamilyHeading: '',
    base:              [] as { name: string; value: string }[],
    fontSizeHeading:   [] as { name: string; value: string }[],
    fontSizeBody:      [] as { name: string; value: string }[],
    letterSpacing:     [] as { name: string; value: string }[],
    lineHeight:        [] as { name: string; value: string }[],
  }
  let hasTypography = false

  for (const collection of collections) {
    const group = collectionToGroup(collection.name)
    if (group === 'unknown') continue

    const modeId = collection.modes[0].modeId
    const vars = allVariables.filter(v => v.variableCollectionId === collection.id)

    for (const variable of vars) {
      const rawValue = variable.valuesByMode[modeId]
      if (rawValue === undefined) continue

      // Collection prefix'ini temizle: "Typography/font-size-base" → "font-size-base"
      const cleanName = stripCollectionPrefix(variable.name)

      // ─── Renk değişkenleri ────────────────────────────────────────────────
      if (variable.resolvedType === 'COLOR') {
        const parts = cleanName.split('/')
        const numberPart = parseInt(parts[parts.length - 1])
        if (isNaN(numberPart)) continue

        const entry = figmaColorToEntry(rawValue as RGB, numberPart)

        if (group === 'palette')           payload.palette.push(entry)
        else if (group === 'successColor') payload.successColor.push(entry)
        else if (group === 'warnColor')    payload.warnColor.push(entry)
        else if (group === 'infoColor')    payload.infoColor.push(entry)
        else if (group === 'errorColor')   payload.errorColor.push(entry)
      }

      // ─── Float değişkenleri ───────────────────────────────────────────────
      else if (variable.resolvedType === 'FLOAT') {
        const value = floatToCssValue(cleanName, rawValue as number)
        const item = { name: cleanName, value }

        if (group === 'radii')            payload.radii.push(item)
        else if (group === 'spacing')     payload.spacing.push(item)
        else if (group === 'typography') {
          hasTypography = true
          const lower = cleanName.toLowerCase()
          // Sıralama önemli — font-size-heading, font-size-body önce kontrol edilmeli
          if (lower.includes('font-size-heading'))      typo.fontSizeHeading.push(item)
          else if (lower.includes('font-size-body'))    typo.fontSizeBody.push(item)
          else if (lower.includes('letter-spacing'))    typo.letterSpacing.push(item)
          else if (lower.includes('line-height'))       typo.lineHeight.push(item)
          else                                          typo.base.push(item)
        }
      }

      // ─── String değişkenleri (font-family) ───────────────────────────────
      else if (variable.resolvedType === 'STRING') {
        if (group === 'typography') {
          hasTypography = true
          const lower = cleanName.toLowerCase()
          if (lower.includes('body'))         typo.fontFamilyBody = rawValue as string
          else if (lower.includes('heading')) typo.fontFamilyHeading = rawValue as string
        }
      }
    }
  }

  if (hasTypography) {
    payload.typography = typo
  }

  // Renk gruplarını number'a göre sırala
  const colorKeys = ['palette', 'successColor', 'warnColor', 'infoColor', 'errorColor'] as const
  for (const key of colorKeys) {
    payload[key].sort((a, b) => a.number - b.number)
  }

  return payload
}

// ─── Backend'e push ───────────────────────────────────────────────────────────

export async function pullAndPushToBackend(
  apiKey: string,
  projectId: string,
  baseUrl: string,
): Promise<number> {
  sendToUI({ type: 'progress', message: 'Reading Figma variables...' })

  const payload = pullFromFigma()

  const totalCount =
    payload.palette.length + payload.successColor.length +
    payload.warnColor.length + payload.infoColor.length +
    payload.errorColor.length + payload.radii.length +
    payload.spacing.length +
    (payload.typography
      ? 2 + payload.typography.base.length + payload.typography.fontSizeHeading.length +
        payload.typography.fontSizeBody.length + payload.typography.letterSpacing.length +
        payload.typography.lineHeight.length
      : 0)

  if (totalCount === 0) {
    throw new Error('No UISqueezy variables found in this Figma file. Run "Sync to Figma" first.')
  }

  sendToUI({ type: 'progress', message: `Sending ${totalCount} variables to UISqueezy...` })

  const res = await fetch(`${baseUrl}/api/v1/figma/pull/${projectId}`, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Unknown error' }))
    throw new Error(err?.message ?? `HTTP ${res.status}`)
  }

  return totalCount
}