/// <reference types="@figma/plugin-typings" />

import type { ColorEntry, TokenResponse, VariableItem } from '../types'
import { hexToRgb, parseNumericValue, sendToUI } from './utils'
import {
  getOrCreateCollection,
  getOrCreateColorVariable,
  getOrCreateFloatVariable,
  getOrCreateStringVariable,
} from './variables'

const SOURCE_NAME_KEY = 'sourceName'
const SOURCE_NUMBER_KEY = 'sourceNumber'

function writeVariableSourceMetadata(variable: Variable, sourceName: string, sourceNumber?: number): void {
  variable.setPluginData(SOURCE_NAME_KEY, sourceName)
  if (sourceNumber !== undefined) {
    variable.setPluginData(SOURCE_NUMBER_KEY, String(sourceNumber))
  }
}

function normalizePathPart(value: string | number | undefined): string {
  return String(value ?? '')
    .trim()
    .replace(/[\/\\]+/g, '/')
    .replace(/\s+/g, '-')
    .replace(/^\/+|\/+$/g, '')
}

function joinVariablePath(...parts: Array<string | number | undefined>): string {
  return parts.map(normalizePathPart).filter(Boolean).join('/')
}

function resolveVariableName(groupPath: string, name: string | number | undefined): string {
  const normalizedGroupPath = normalizePathPart(groupPath).toLowerCase()
  const normalizedName = normalizePathPart(name)

  if (!normalizedGroupPath) return normalizedName
  if (normalizedName.toLowerCase() === normalizedGroupPath) return normalizedName
  if (normalizedName.toLowerCase().startsWith(`${normalizedGroupPath}/`)) return normalizedName

  return joinVariablePath(groupPath, normalizedName)
}

export async function syncColorGroup(
  collection: VariableCollection,
  groupPath: string,
  entries: ColorEntry[],
): Promise<number> {
  if (!entries || !entries.length) return 0

  console.log('[UISqueezy] Sync color group:', {
    collectionName: collection.name,
    groupPath,
    count: entries.length,
  })

  const modeId = collection.modes[0].modeId
  let count = 0

  for (const entry of entries) {
    try {
      const sourceName = entry.name || String(entry.number)
      const variableName = resolveVariableName(groupPath, sourceName)
      const variable = await getOrCreateColorVariable(variableName, collection)
      const rgb = hexToRgb(entry.hex)

      writeVariableSourceMetadata(variable, sourceName, entry.number)
      variable.setValueForMode(modeId, { r: rgb.r, g: rgb.g, b: rgb.b, a: 1 })
      count++
    } catch (err) {
      console.error('[UISqueezy] Color variable sync failed:', {
        collectionName: collection.name,
        groupPath,
        entry,
        error: err,
      })
      throw new Error(`Failed to sync color ${entry.number} in ${collection.name}`)
    }
  }

  return count
}

export async function syncVariableGroup(
  collection: VariableCollection,
  groupPath: string,
  items: VariableItem[],
  forceString: boolean,
  scopes?: VariableScope[],
): Promise<number> {
  if (!items || !items.length) return 0

  console.log('[UISqueezy] Sync variable group:', {
    collectionName: collection.name,
    groupPath,
    count: items.length,
    type: forceString ? 'STRING' : 'FLOAT_OR_STRING',
    scopes,
  })

  const modeId = collection.modes[0].modeId
  let count = 0

  for (const item of items) {
    try {
      const numericVal = parseNumericValue(item.value)
      const useFloat = !forceString && numericVal !== null
      const variableName = resolveVariableName(groupPath, item.name)

      if (useFloat) {
        const variable = await getOrCreateFloatVariable(variableName, collection)
        writeVariableSourceMetadata(variable, item.name)
        if (scopes?.length) variable.scopes = scopes
        variable.setValueForMode(modeId, numericVal as number)
      } else {
        const variable = await getOrCreateStringVariable(variableName, collection)
        writeVariableSourceMetadata(variable, item.name)
        if (scopes?.length) variable.scopes = scopes
        variable.setValueForMode(modeId, item.value)
      }

      count++
    } catch (err) {
      console.error('[UISqueezy] Variable sync failed:', {
        collectionName: collection.name,
        groupPath,
        item,
        error: err,
      })
      throw new Error(`Failed to sync variable ${item.name} in ${collection.name}`)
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

export function projectCollectionName(
  projectId: string,
  collectionName?: string,
  projectName?: string,
): string {
  const baseName = `UISqueezy - ${projectLabel(projectId, projectName)}`
  return collectionName ? `${baseName} - ${collectionName}` : baseName
}

function colorGroupPath(groupName: string): string {
  return joinVariablePath('color', 'core', groupName.toLowerCase())
}

function tokenGroupPath(moduleName: string): string {
  return joinVariablePath(moduleName, 'core')
}

async function removeLegacyProjectCollections(
  projectId: string,
  activeCollection: VariableCollection,
): Promise<void> {
  const collections = await figma.variables.getLocalVariableCollectionsAsync()
  const shortIdMarker = `(${projectId.slice(0, 8)}) - `
  const legacyPrefix = `UISqueezy/${projectId}/`

  for (const collection of collections) {
    if (collection.id === activeCollection.id) continue

    const isLegacyProjectCollection =
      collection.name.startsWith(legacyPrefix) ||
      (collection.name.startsWith('UISqueezy - ') && collection.name.includes(shortIdMarker))

    if (!isLegacyProjectCollection) continue

    try {
      collection.remove()
    } catch (err) {
      console.warn('[UISqueezy] Failed to remove legacy Figma collection:', {
        collectionName: collection.name,
        error: err,
      })
    }
  }
}

export async function syncTokens(
  tokens: TokenResponse,
  projectId: string,
  projectName?: string,
): Promise<number> {
  let total = 0
  const collection = await getOrCreateCollection(projectCollectionName(projectId, undefined, projectName))
  await removeLegacyProjectCollections(projectId, collection)

  console.log('[UISqueezy] Sync tokens started:', {
    projectId,
    projectName: projectName || tokens.projectName || '',
    collectionName: collection.name,
  })

  const semanticColors: { name: string; entries: ColorEntry[] }[] = [
    { name: 'Primary', entries: tokens.palette },
    { name: 'Success', entries: tokens.successColor },
    { name: 'Warning', entries: tokens.warnColor },
    { name: 'Info', entries: tokens.infoColor },
    { name: 'Error', entries: tokens.errorColor },
  ]

  for (const group of semanticColors) {
    sendToUI({ type: 'progress', message: group.name + ' colors syncing...' })
    total += await syncColorGroup(collection, colorGroupPath(group.name), group.entries)
  }

  if (tokens.colorGroups) {
    for (const [groupName, entries] of Object.entries(tokens.colorGroups)) {
      if (!entries?.length) continue
      const capitalizedName = groupName.charAt(0).toUpperCase() + groupName.slice(1)
      sendToUI({ type: 'progress', message: capitalizedName + ' colors syncing...' })
      total += await syncColorGroup(collection, colorGroupPath(capitalizedName), entries)
    }
  }

  if (tokens.typography) {
    sendToUI({ type: 'progress', message: 'Typography syncing...' })
    const typo = tokens.typography
    const typoPath = tokenGroupPath('font')

    const familyScalars: VariableItem[] = [
      { name: 'font-family/body', value: typo.fontFamilyBody },
      { name: 'font-family/heading', value: typo.fontFamilyHeading },
    ].filter(item => item.value) as VariableItem[]

    if (familyScalars.length) {
      total += await syncVariableGroup(collection, typoPath, familyScalars, true, ['FONT_FAMILY'])
    }
    if (typo.fontFamilyList?.length) {
      total += await syncVariableGroup(collection, typoPath, typo.fontFamilyList as VariableItem[], true, ['FONT_FAMILY'])
    }
    if (typo.fontWeight?.length) {
      total += await syncVariableGroup(collection, typoPath, typo.fontWeight as VariableItem[], true, ['FONT_STYLE'])
    }
    if (typo.fontSizeHeading?.length) {
      total += await syncVariableGroup(collection, typoPath, typo.fontSizeHeading as VariableItem[], false, ['FONT_SIZE'])
    }
    if (typo.fontSizeBody?.length) {
      total += await syncVariableGroup(collection, typoPath, typo.fontSizeBody as VariableItem[], false, ['FONT_SIZE'])
    }
    if (typo.letterSpacing?.length) {
      total += await syncVariableGroup(collection, typoPath, typo.letterSpacing as VariableItem[], false, ['LETTER_SPACING'])
    }
    if (typo.lineHeight?.length) {
      total += await syncVariableGroup(collection, typoPath, typo.lineHeight as VariableItem[], false, ['LINE_HEIGHT'])
    }
    if (typo.paragraphSpacing?.length) {
      total += await syncVariableGroup(collection, typoPath, typo.paragraphSpacing as VariableItem[], false, ['PARAGRAPH_SPACING'])
    }
    if (typo.base?.length) {
      total += await syncVariableGroup(collection, typoPath, typo.base as VariableItem[], false)
    }
    if (typo.customTokens?.length) {
      total += await syncVariableGroup(collection, typoPath, typo.customTokens as VariableItem[], true)
    }
  }

  if (tokens.radii?.length) {
    sendToUI({ type: 'progress', message: 'Border radius syncing...' })
    total += await syncVariableGroup(collection, tokenGroupPath('radii'), tokens.radii, false)
  }

  if (tokens.spacing?.length) {
    sendToUI({ type: 'progress', message: 'Spacing syncing...' })
    total += await syncVariableGroup(collection, tokenGroupPath('spacing'), tokens.spacing, false)
  }

  if (tokens.shadow?.length) {
    sendToUI({ type: 'progress', message: 'Shadow syncing...' })
    total += await syncVariableGroup(collection, tokenGroupPath('shadow'), tokens.shadow, true)
  }

  if (tokens.size?.length) {
    sendToUI({ type: 'progress', message: 'Size syncing...' })
    total += await syncVariableGroup(collection, tokenGroupPath('size'), tokens.size, false)
  }

  if (tokens.breakpoint?.length) {
    sendToUI({ type: 'progress', message: 'Breakpoint syncing...' })
    total += await syncVariableGroup(collection, tokenGroupPath('breakpoint'), tokens.breakpoint, false)
  }

  if (tokens.zIndices?.length) {
    sendToUI({ type: 'progress', message: 'Z-Indices syncing...' })
    total += await syncVariableGroup(collection, tokenGroupPath('z-index'), tokens.zIndices, true)
  }

  console.log('[UISqueezy] Sync tokens completed:', { projectId, total, collectionName: collection.name })
  return total
}
