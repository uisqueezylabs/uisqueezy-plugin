/// <reference types="@figma/plugin-typings" />

import type { TokenResponse, ColorEntry, VariableItem } from '../types'
import { hexToRgb, parseNumericValue, sendToUI } from './utils'
import {
  getOrCreateCollection,
  getOrCreateColorVariable,
  getOrCreateStringVariable,
  getOrCreateFloatVariable,
} from './variables'

export async function syncColorGroup(
  collectionName: string,
  entries: ColorEntry[],
): Promise<number> {
  if (!entries || !entries.length) return 0

  const collection = await getOrCreateCollection(collectionName)
  const modeId = collection.modes[0].modeId
  let count = 0

  for (const entry of entries) {
    const varName = collectionName + '/' + entry.number
    const variable = await getOrCreateColorVariable(varName, collection)
    const rgb = hexToRgb(entry.hex)
    variable.setValueForMode(modeId, { r: rgb.r, g: rgb.g, b: rgb.b, a: 1 })
    count++
  }

  return count
}

export async function syncVariableGroup(
  collectionName: string,
  items: VariableItem[],
  forceString: boolean,
): Promise<number> {
  if (!items || !items.length) return 0

  const collection = await getOrCreateCollection(collectionName)
  const modeId = collection.modes[0].modeId
  let count = 0

  for (const item of items) {
    const numericVal = parseNumericValue(item.value)
    const useFloat = !forceString && numericVal !== null
    const varName = collectionName + '/' + item.name

    if (useFloat) {
      const variable = await getOrCreateFloatVariable(varName, collection)
      variable.setValueForMode(modeId, numericVal as number)
    } else {
      const variable = await getOrCreateStringVariable(varName, collection)
      variable.setValueForMode(modeId, item.value)
    }
    count++
  }

  return count
}

export async function syncTokens(tokens: TokenResponse): Promise<number> {
  let total = 0

  // ─── Colors ───────────────────────────────────────────────────────────────
  const colorGroups: { name: string; entries: ColorEntry[] }[] = [
    { name: 'Primary', entries: tokens.palette },
    { name: 'Success', entries: tokens.successColor },
    { name: 'Warning', entries: tokens.warnColor },
    { name: 'Info',    entries: tokens.infoColor },
    { name: 'Error',   entries: tokens.errorColor },
  ]

  for (const group of colorGroups) {
    sendToUI({ type: 'progress', message: group.name + ' colors syncing...' })
    total += await syncColorGroup(group.name, group.entries)
  }

  // ─── Typography ───────────────────────────────────────────────────────────
  if (tokens.typography) {
    sendToUI({ type: 'progress', message: 'Typography syncing...' })
    const typo = tokens.typography

    const familyItems: VariableItem[] = [
      { name: 'font-family/body',    value: typo.fontFamilyBody },
      { name: 'font-family/heading', value: typo.fontFamilyHeading },
    ]
    total += await syncVariableGroup('Typography', familyItems, true)

    const numericGroups: { key: keyof typeof typo }[] = [
      { key: 'base' },
      { key: 'fontSizeHeading' },
      { key: 'fontSizeBody' },
      { key: 'letterSpacing' },
      { key: 'lineHeight' },
    ]

    for (const g of numericGroups) {
      const items = typo[g.key] as VariableItem[]
      if (items && items.length) {
        total += await syncVariableGroup('Typography', items, false)
      }
    }

    // Custom typography token'ları — string olarak sakla (fontFamily, fontWeight vb.)
    if (typo.customTokens && typo.customTokens.length) {
      total += await syncVariableGroup('Typography', typo.customTokens, true)
    }
  }

  // ─── Border Radius ────────────────────────────────────────────────────────
  if (tokens.radii?.length) {
    sendToUI({ type: 'progress', message: 'Border radius syncing...' })
    total += await syncVariableGroup('Border Radius', tokens.radii, false)
  }

  // ─── Spacing ──────────────────────────────────────────────────────────────
  if (tokens.spacing?.length) {
    sendToUI({ type: 'progress', message: 'Spacing syncing...' })
    total += await syncVariableGroup('Spacing', tokens.spacing, false)
  }

  // ─── Shadow ───────────────────────────────────────────────────────────────
  // Shadow değerleri CSS box-shadow string'idir — daima STRING variable
  if (tokens.shadow?.length) {
    sendToUI({ type: 'progress', message: 'Shadow syncing...' })
    total += await syncVariableGroup('Shadow', tokens.shadow, true)
  }

  // ─── Size ─────────────────────────────────────────────────────────────────
  if (tokens.size?.length) {
    sendToUI({ type: 'progress', message: 'Size syncing...' })
    total += await syncVariableGroup('Size', tokens.size, false)
  }

  // ─── Breakpoint ───────────────────────────────────────────────────────────
  if (tokens.breakpoint?.length) {
    sendToUI({ type: 'progress', message: 'Breakpoint syncing...' })
    total += await syncVariableGroup('Breakpoint', tokens.breakpoint, false)
  }

  // ─── Z-Indices ────────────────────────────────────────────────────────────
  // Z-index değerleri 'auto' string içerebilir — STRING olarak sakla
  if (tokens.zIndices?.length) {
    sendToUI({ type: 'progress', message: 'Z-Indices syncing...' })
    total += await syncVariableGroup('Z-Indices', tokens.zIndices, true)
  }

  return total
}