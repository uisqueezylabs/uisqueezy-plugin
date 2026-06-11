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
  scopes?: VariableScope[],
): Promise<number> {
  if (!items || !items.length) return 0

  console.log('[UISqueezy] Sync variable group:', {
    collectionName,
    count: items.length,
    type: forceString ? 'STRING' : 'FLOAT_OR_STRING',
    scopes,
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
        // Figma scope'ları ayarla — pull geri-dönüşünde doğru sınıflandırma sağlar
        if (scopes?.length) variable.scopes = scopes
        variable.setValueForMode(modeId, numericVal as number)
      } else {
        const variable = await getOrCreateStringVariable(varName, collection)
        writeVariableSourceMetadata(variable, varName)
        if (scopes?.length) variable.scopes = scopes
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

  // ─── Semantic Colors ──────────────────────────────────────────────────────
  const semanticColors: { name: string; entries: ColorEntry[] }[] = [
    { name: 'Primary', entries: tokens.palette },
    { name: 'Success', entries: tokens.successColor },
    { name: 'Warning', entries: tokens.warnColor },
    { name: 'Info',    entries: tokens.infoColor },
    { name: 'Error',   entries: tokens.errorColor },
  ]

  for (const group of semanticColors) {
    sendToUI({ type: 'progress', message: group.name + ' colors syncing...' })
    total += await syncColorGroup(projectCollectionName(projectId, group.name, projectName), group.entries)
  }

  // ─── Named Color Groups (kullanıcı tanımlı: magenta, lime, neutral vb.) ──
  if (tokens.colorGroups) {
    for (const [groupName, entries] of Object.entries(tokens.colorGroups)) {
      if (!entries?.length) continue
      const capitalizedName = groupName.charAt(0).toUpperCase() + groupName.slice(1)
      sendToUI({ type: 'progress', message: capitalizedName + ' colors syncing...' })
      total += await syncColorGroup(
        projectCollectionName(projectId, capitalizedName, projectName),
        entries,
      )
    }
  }

  // ─── Typography ───────────────────────────────────────────────────────────
  if (tokens.typography) {
    sendToUI({ type: 'progress', message: 'Typography syncing...' })
    const typo = tokens.typography
    const collName = projectCollectionName(projectId, 'Typography', projectName)

    // font-family scalar'ları — FONT_FAMILY scope
    const familyScalars: VariableItem[] = [
      { name: 'font-family/body',    value: typo.fontFamilyBody },
      { name: 'font-family/heading', value: typo.fontFamilyHeading },
    ].filter(item => item.value) as VariableItem[]
    if (familyScalars.length) {
      total += await syncVariableGroup(collName, familyScalars, true, ['FONT_FAMILY'])
    }

    // Font ailesi listesi — FONT_FAMILY scope
    if (typo.fontFamilyList?.length) {
      total += await syncVariableGroup(collName, typo.fontFamilyList as VariableItem[], true, ['FONT_FAMILY'])
    }

    // Font ağırlıkları — FONT_STYLE scope (Figma STRING weight için FONT_STYLE kullanır)
    if (typo.fontWeight?.length) {
      total += await syncVariableGroup(collName, typo.fontWeight as VariableItem[], true, ['FONT_STYLE'])
    }

    // Font boyutları — FONT_SIZE scope
    if (typo.fontSizeHeading?.length) {
      total += await syncVariableGroup(collName, typo.fontSizeHeading as VariableItem[], false, ['FONT_SIZE'])
    }
    if (typo.fontSizeBody?.length) {
      total += await syncVariableGroup(collName, typo.fontSizeBody as VariableItem[], false, ['FONT_SIZE'])
    }

    // Harf aralığı — LETTER_SPACING scope
    if (typo.letterSpacing?.length) {
      total += await syncVariableGroup(collName, typo.letterSpacing as VariableItem[], false, ['LETTER_SPACING'])
    }

    // Satır yüksekliği — LINE_HEIGHT scope
    if (typo.lineHeight?.length) {
      total += await syncVariableGroup(collName, typo.lineHeight as VariableItem[], false, ['LINE_HEIGHT'])
    }

    // Paragraf aralığı — PARAGRAPH_SPACING scope
    if (typo.paragraphSpacing?.length) {
      total += await syncVariableGroup(collName, typo.paragraphSpacing as VariableItem[], false, ['PARAGRAPH_SPACING'])
    }

    // Base (genel) typography — scope yok, pull scope-fallback ile yönetir
    if (typo.base?.length) {
      total += await syncVariableGroup(collName, typo.base as VariableItem[], false)
    }

    // Custom token'lar — string, scope yok
    if (typo.customTokens?.length) {
      total += await syncVariableGroup(collName, typo.customTokens as VariableItem[], true)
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
