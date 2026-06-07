/// <reference types="@figma/plugin-typings" />

import type { TokenResponse, ColorEntry, VariableItem } from '../types'
import { hexToRgb, parseNumericValue, sendToUI } from './utils'
import {
  getOrCreateCollection,
  getOrCreateColorVariable,
  getOrCreateStringVariable,
  getOrCreateFloatVariable,
} from './variables'

const SOURCE_NAME_KEY = 'sourceName'
const SOURCE_NUMBER_KEY = 'sourceNumber'

function writeVariableSourceMetadata(variable: Variable, sourceName: string, sourceNumber?: number): void {
  variable.setPluginData(SOURCE_NAME_KEY, sourceName)
  if (sourceNumber !== undefined) {
    variable.setPluginData(SOURCE_NUMBER_KEY, String(sourceNumber))
  }
}

export async function syncColorGroup(
  collectionName: string,
  entries: ColorEntry[],
): Promise<number> {
  if (!entries || !entries.length) return 0

  console.log('[UISqueezy] Sync color group:', { collectionName, count: entries.length })
  const collection = await getOrCreateCollection(collectionName)
  const modeId = collection.modes[0].modeId
  let count = 0

  for (const entry of entries) {
    try {
      const varName = String(entry.number)
      const variable = await getOrCreateColorVariable(varName, collection)
      const rgb = hexToRgb(entry.hex)
      writeVariableSourceMetadata(variable, varName, entry.number)
      variable.setValueForMode(modeId, { r: rgb.r, g: rgb.g, b: rgb.b, a: 1 })
      count++
    } catch (err) {
      console.error('[UISqueezy] Color variable sync failed:', { collectionName, entry, error: err })
      throw new Error(`Failed to sync color ${entry.number} in ${collectionName}`)
    }
  }

  return count
}

export async function syncVariableGroup(
  collectionName: string,
  items: VariableItem[],
  forceString: boolean,
): Promise<number> {
  if (!items || !items.length) return 0

  console.log('[UISqueezy] Sync variable group:', {
    collectionName,
    count: items.length,
    type: forceString ? 'STRING' : 'FLOAT_OR_STRING',
  })
  const collection = await getOrCreateCollection(collectionName)
  const modeId = collection.modes[0].modeId
  let count = 0

  for (const item of items) {
    try {
      const numericVal = parseNumericValue(item.value)
      const useFloat = !forceString && numericVal !== null
      const varName = item.name

      if (useFloat) {
        const variable = await getOrCreateFloatVariable(varName, collection)
        writeVariableSourceMetadata(variable, varName)
        variable.setValueForMode(modeId, numericVal as number)
      } else {
        const variable = await getOrCreateStringVariable(varName, collection)
        writeVariableSourceMetadata(variable, varName)
        variable.setValueForMode(modeId, item.value)
      }
      count++
    } catch (err) {
      console.error('[UISqueezy] Variable sync failed:', { collectionName, item, error: err })
      throw new Error(`Failed to sync variable ${item.name} in ${collectionName}`)
    }
  }

  return count
}

function projectLabel(projectId: string, projectName?: string): string {
  const safeName = (projectName || 'Project')
    .replace(/[\/\\]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()

  return `${safeName || 'Project'} (${projectId.slice(0, 8)})`
}

export function projectCollectionName(projectId: string, collectionName: string, projectName?: string): string {
  return `UISqueezy - ${projectLabel(projectId, projectName)} - ${collectionName}`
}

export async function syncTokens(tokens: TokenResponse, projectId: string, projectName?: string): Promise<number> {
  let total = 0
  console.log('[UISqueezy] Sync tokens started:', {
    projectId,
    projectName: projectName || tokens.projectName || '',
  })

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
    total += await syncColorGroup(projectCollectionName(projectId, group.name, projectName), group.entries)
  }

  // ─── Typography ───────────────────────────────────────────────────────────
  if (tokens.typography) {
    sendToUI({ type: 'progress', message: 'Typography syncing...' })
    const typo = tokens.typography

    const familyItems: VariableItem[] = [
      { name: 'font-family/body',    value: typo.fontFamilyBody },
      { name: 'font-family/heading', value: typo.fontFamilyHeading },
    ]
    total += await syncVariableGroup(projectCollectionName(projectId, 'Typography', projectName), familyItems, true)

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
        total += await syncVariableGroup(projectCollectionName(projectId, 'Typography', projectName), items, false)
      }
    }

    // Custom typography token'ları — string olarak sakla (fontFamily, fontWeight vb.)
    if (typo.customTokens && typo.customTokens.length) {
      total += await syncVariableGroup(projectCollectionName(projectId, 'Typography', projectName), typo.customTokens, true)
    }
  }

  // ─── Border Radius ────────────────────────────────────────────────────────
  if (tokens.radii?.length) {
    sendToUI({ type: 'progress', message: 'Border radius syncing...' })
    total += await syncVariableGroup(projectCollectionName(projectId, 'Border Radius', projectName), tokens.radii, false)
  }

  // ─── Spacing ──────────────────────────────────────────────────────────────
  if (tokens.spacing?.length) {
    sendToUI({ type: 'progress', message: 'Spacing syncing...' })
    total += await syncVariableGroup(projectCollectionName(projectId, 'Spacing', projectName), tokens.spacing, false)
  }

  // ─── Shadow ───────────────────────────────────────────────────────────────
  // Shadow değerleri CSS box-shadow string'idir — daima STRING variable
  if (tokens.shadow?.length) {
    sendToUI({ type: 'progress', message: 'Shadow syncing...' })
    total += await syncVariableGroup(projectCollectionName(projectId, 'Shadow', projectName), tokens.shadow, true)
  }

  // ─── Size ─────────────────────────────────────────────────────────────────
  if (tokens.size?.length) {
    sendToUI({ type: 'progress', message: 'Size syncing...' })
    total += await syncVariableGroup(projectCollectionName(projectId, 'Size', projectName), tokens.size, false)
  }

  // ─── Breakpoint ───────────────────────────────────────────────────────────
  if (tokens.breakpoint?.length) {
    sendToUI({ type: 'progress', message: 'Breakpoint syncing...' })
    total += await syncVariableGroup(projectCollectionName(projectId, 'Breakpoint', projectName), tokens.breakpoint, false)
  }

  // ─── Z-Indices ────────────────────────────────────────────────────────────
  // Z-index değerleri 'auto' string içerebilir — STRING olarak sakla
  if (tokens.zIndices?.length) {
    sendToUI({ type: 'progress', message: 'Z-Indices syncing...' })
    total += await syncVariableGroup(projectCollectionName(projectId, 'Z-Indices', projectName), tokens.zIndices, true)
  }

  console.log('[UISqueezy] Sync tokens completed:', { projectId, total })
  return total
}
