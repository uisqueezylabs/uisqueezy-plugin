// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

import type {
  TokenResponse,
  ColorEntry,
  VariableItem,
  StoredConfig,
  UIMessage,
} from './app/types'

const STORAGE_KEY = 'uisqueezy_config'
const DEFAULT_BASE_URL = 'http://localhost:5001'

// ─── Yardımcı fonksiyonlar ───────────────────────────────────────────────────

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '')
  return {
    r: Number.parseInt(clean.slice(0, 2), 16) / 255,
    g: Number.parseInt(clean.slice(2, 4), 16) / 255,
    b: Number.parseInt(clean.slice(4, 6), 16) / 255,
  }
}

function sendToUI(msg: UIMessage): void {
  figma.ui.postMessage(msg)
}

// ─── Storage ─────────────────────────────────────────────────────────────────

async function saveConfig(config: StoredConfig): Promise<void> {
  await figma.clientStorage.setAsync(STORAGE_KEY, JSON.stringify(config))
}

async function loadConfig(): Promise<StoredConfig | null> {
  try {
    const raw = await figma.clientStorage.getAsync(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw as string) as StoredConfig
  } catch {
    return null
  }
}

// ─── Collection & Variable yönetimi ─────────────────────────────────────────

function getOrCreateCollection(name: string): VariableCollection {
  const existing = figma.variables
    .getLocalVariableCollections()
    .find(function (c: VariableCollection) { return c.name === name })
  if (existing) return existing
  return figma.variables.createVariableCollection(name)
}

function getOrCreateColorVariable(name: string, collection: VariableCollection): Variable {
  const existing = figma.variables
    .getLocalVariables('COLOR')
    .find(function (v: Variable) {
      return v.name === name && v.variableCollectionId === collection.id
    })
  if (existing) return existing
  return figma.variables.createVariable(name, collection, 'COLOR')
}

function getOrCreateStringVariable(name: string, collection: VariableCollection): Variable {
  const existing = figma.variables
    .getLocalVariables('STRING')
    .find(function (v: Variable) {
      return v.name === name && v.variableCollectionId === collection.id
    })
  if (existing) return existing
  return figma.variables.createVariable(name, collection, 'STRING')
}

function getOrCreateFloatVariable(name: string, collection: VariableCollection): Variable {
  const existing = figma.variables
    .getLocalVariables('FLOAT')
    .find(function (v: Variable) {
      return v.name === name && v.variableCollectionId === collection.id
    })
  if (existing) return existing
  return figma.variables.createVariable(name, collection, 'FLOAT')
}

// ─── Değer parse ─────────────────────────────────────────────────────────────

function parseNumericValue(value: string): number | null {
  // "16px", "1.5em", "0.02rem", "1.5" gibi değerleri float'a çevirir
  const match = value.match(/^(-?[\d.]+)/)
  if (!match) return null
  return parseFloat(match[1])
}

// ─── Color sync ──────────────────────────────────────────────────────────────

function syncColorGroup(
  collectionName: string,
  entries: ColorEntry[],
): number {
  if (!entries || !entries.length) return 0

  const collection = getOrCreateCollection(collectionName)
  const modeId = collection.modes[0].modeId
  let count = 0

  for (const entry of entries) {
    const varName = collectionName + '/' + entry.number
    const variable = getOrCreateColorVariable(varName, collection)
    const rgb = hexToRgb(entry.hex)
    variable.setValueForMode(modeId, { r: rgb.r, g: rgb.g, b: rgb.b, a: 1 })
    count++
  }

  return count
}

// ─── Generic variable sync (STRING veya FLOAT) ───────────────────────────────

function syncVariableGroup(
  collectionName: string,
  items: VariableItem[],
  forceString: boolean,
): number {
  if (!items || !items.length) return 0

  const collection = getOrCreateCollection(collectionName)
  const modeId = collection.modes[0].modeId
  let count = 0

  for (const item of items) {
    const numericVal = parseNumericValue(item.value)
    const useFloat = !forceString && numericVal !== null

    const varName = collectionName + '/' + item.name

    if (useFloat) {
      const variable = getOrCreateFloatVariable(varName, collection)
      variable.setValueForMode(modeId, numericVal as number)
    } else {
      const variable = getOrCreateStringVariable(varName, collection)
      variable.setValueForMode(modeId, item.value)
    }
    count++
  }

  return count
}

// ─── Token sync ──────────────────────────────────────────────────────────────

async function syncTokens(tokens: TokenResponse): Promise<number> {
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
    total += syncColorGroup(group.name, group.entries)
  }

  // ─── Typography ───────────────────────────────────────────────────────────
  if (tokens.typography) {
    sendToUI({ type: 'progress', message: 'Typography syncing...' })
    const typo = tokens.typography

    // Font families — STRING
    const familyItems: VariableItem[] = [
      { name: 'font-family/body',    value: typo.fontFamilyBody },
      { name: 'font-family/heading', value: typo.fontFamilyHeading },
    ]
    total += syncVariableGroup('Typography', familyItems, true)

    // Numeric typography values — FLOAT
    const numericGroups: { key: keyof typeof typo; prefix: string }[] = [
      { key: 'base',            prefix: 'base' },
      { key: 'fontSizeHeading', prefix: 'font-size-heading' },
      { key: 'fontSizeBody',    prefix: 'font-size-body' },
      { key: 'letterSpacing',   prefix: 'letter-spacing' },
      { key: 'lineHeight',      prefix: 'line-height' },
    ]

    for (const g of numericGroups) {
      const items = typo[g.key] as VariableItem[]
      if (items && items.length) {
        total += syncVariableGroup('Typography', items, false)
      }
    }
  }

  // ─── Border Radius ────────────────────────────────────────────────────────
  if (tokens.radii && tokens.radii.length) {
    sendToUI({ type: 'progress', message: 'Border radius syncing...' })
    total += syncVariableGroup('Border Radius', tokens.radii, false)
  }

  // ─── Spacing ──────────────────────────────────────────────────────────────
  if (tokens.spacing && tokens.spacing.length) {
    sendToUI({ type: 'progress', message: 'Spacing syncing...' })
    total += syncVariableGroup('Spacing', tokens.spacing, false)
  }

  return total
}

// ─── Plugin başlat ───────────────────────────────────────────────────────────

figma.showUI(__html__, {
  width: 520,
  height: 560,
  title: 'UISqueezy',
})

async function init(): Promise<void> {
  let projectId = ''
  let apiKey = ''
  let projectName = ''

  const stored = await loadConfig()
  if (stored) {
    projectId   = stored.projectId
    apiKey      = stored.apiKey
    projectName = stored.projectName || ''
  }

  if (figma.command) {
    try {
      const data = JSON.parse(figma.command) as { projectId?: string; apiKey?: string; projectName?: string }
      if (data.projectId)   projectId   = data.projectId
      if (data.apiKey)      apiKey      = data.apiKey
      if (data.projectName) projectName = data.projectName
      if (projectId && apiKey) {
        await saveConfig({ projectId, apiKey, baseUrl: DEFAULT_BASE_URL, projectName })
      }
    } catch {
      // ignore
    }
  }

  if (projectId || apiKey) {
    sendToUI({ type: 'init', projectId, apiKey, projectName })
  }
}

init()

// ─── Mesaj dinleyici ─────────────────────────────────────────────────────────

figma.ui.onmessage = async function (msg: any) {
  if (msg.type === 'cancel') {
    figma.closePlugin()
    return
  }

  if (msg.type === 'copy') {
    figma.notify(msg.text + ' copied', { timeout: 1500 })
    return
  }

  if (msg.type !== 'sync') return

  try {
    sendToUI({ type: 'progress', message: 'Fetching tokens...' })

    const res = await fetch(
      msg.baseUrl + '/api/v1/figma/tokens/' + msg.projectId,
      {
        method: 'GET',
        headers: {
          'x-api-key': msg.apiKey,
          'Content-Type': 'application/json',
        },
      },
    )

    if (!res.ok) {
      const err = await res.json().catch(function () { return { message: 'Unknown error' } })
      sendToUI({
        type: 'error',
        message: (err && err.message) ? err.message : ('HTTP ' + res.status),
      })
      return
    }

    const response = await res.json()
    const tokens: TokenResponse = response.data

    if (tokens.projectName) {
      await saveConfig({
        projectId:   msg.projectId,
        apiKey:      msg.apiKey,
        baseUrl:     msg.baseUrl,
        projectName: tokens.projectName,
      })
    }

    const count = await syncTokens(tokens)

    sendToUI({ type: 'success', count, tokens })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error'
    sendToUI({ type: 'error', message })
  }
}