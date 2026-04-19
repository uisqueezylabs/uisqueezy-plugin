// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

import type {
  TokenResponse,
  ColorEntry,
  UIMessage,
  StoredConfig,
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

// ─── Variable collection yönetimi ────────────────────────────────────────────

function getOrCreateCollection(name: string): VariableCollection {
  const existing = figma.variables
    .getLocalVariableCollections()
    .find(function (c: VariableCollection) { return c.name === name })
  if (existing) return existing
  return figma.variables.createVariableCollection(name)
}

function getOrCreateVariable(name: string, collection: VariableCollection): Variable {
  const existing = figma.variables
    .getLocalVariables('COLOR')
    .find(function (v: Variable) {
      return v.name === name && v.variableCollectionId === collection.id
    })
  if (existing) return existing
  return figma.variables.createVariable(name, collection, 'COLOR')
}

// ─── Token sync ──────────────────────────────────────────────────────────────

async function syncTokens(tokens: TokenResponse): Promise<number> {
  const groups: { collectionName: string; entries: ColorEntry[] }[] = [
    { collectionName: 'Primary', entries: tokens.palette },
    { collectionName: 'Success', entries: tokens.successColor },
    { collectionName: 'Warning', entries: tokens.warnColor },
    { collectionName: 'Info',    entries: tokens.infoColor },
    { collectionName: 'Error',   entries: tokens.errorColor },
  ]

  let totalCount = 0

  for (const group of groups) {
    if (!group.entries || !group.entries.length) continue

    sendToUI({ type: 'progress', message: group.collectionName + ' tokenları oluşturuluyor...' })

    const collection = getOrCreateCollection(group.collectionName)
    const modeId = collection.modes[0].modeId

    for (const entry of group.entries) {
      const varName = group.collectionName + '/' + entry.number
      const variable = getOrCreateVariable(varName, collection)
      const rgb = hexToRgb(entry.hex)
      variable.setValueForMode(modeId, { r: rgb.r, g: rgb.g, b: rgb.b, a: 1 })
      totalCount++
    }
  }

  return totalCount
}

// ─── Plugin başlat ───────────────────────────────────────────────────────────

figma.showUI(__html__, {
  width: 750,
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

  // Hex kopyalama — Figma notification olarak göster
  if (msg.type === 'copy') {
    figma.notify(msg.text + ' copied', { timeout: 1500 })
    return
  }

  if (msg.type !== 'sync') return

  try {
    sendToUI({ type: 'progress', message: 'Tokenlar çekiliyor...' })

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
      const err = await res.json().catch(function () { return { message: 'Bilinmeyen hata' } })
      sendToUI({
        type: 'error',
        message: (err && err.message) ? err.message : ('HTTP ' + res.status + ' hatası'),
      })
      return
    }

    const response = await res.json()
    const tokens: TokenResponse = response.data

    // projectName'i storage'a kaydet
    if (tokens.projectName) {
      await saveConfig({
        projectId:   msg.projectId,
        apiKey:      msg.apiKey,
        baseUrl:     msg.baseUrl,
        projectName: tokens.projectName,
      })
    }

    sendToUI({ type: 'progress', message: 'Figma Variables oluşturuluyor...' })

    const count = await syncTokens(tokens)

    sendToUI({ type: 'success', count, tokens })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Beklenmeyen bir hata oluştu'
    sendToUI({ type: 'error', message })
  }
}