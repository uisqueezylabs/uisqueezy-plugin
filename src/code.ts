/*
 * -----------------------------------------------------------------
 * Copyright © 2026 Anystation Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import type {
  PluginMessage,
  TokenResponse,
  ColorEntry,
  UIMessage,
} from './app/types'

// ─── Yardımcı fonksiyonlar ───────────────────────────────────────────────────

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '')
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  }
}

function sendToUI(msg: UIMessage): void {
  figma.ui.postMessage(msg)
}

// ─── Variable collection yönetimi ────────────────────────────────────────────

function getOrCreateCollection(name: string): VariableCollection {
  const existing = figma.variables
    .getLocalVariableCollections()
    .find((c) => c.name === name)
  return existing ?? figma.variables.createVariableCollection(name)
}

function getOrCreateVariable(
  name: string,
  collection: VariableCollection,
): Variable {
  const existing = figma.variables
    .getLocalVariables('COLOR')
    .find(
      (v) =>
        v.name === name && v.variableCollectionId === collection.id,
    )
  return existing ?? figma.variables.createVariable(name, collection, 'COLOR')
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

  for (const { collectionName, entries } of groups) {
    if (!entries?.length) continue

    sendToUI({
      type: 'progress',
      message: `${collectionName} tokenları oluşturuluyor...`,
    })

    const collection = getOrCreateCollection(collectionName)
    const modeId = collection.modes[0].modeId

    for (const entry of entries) {
      // "Primary/400" formatında variable adı — Figma'da klasör gibi görünür
      const varName = `${collectionName}/${entry.number}`
      const variable = getOrCreateVariable(varName, collection)
      const { r, g, b } = hexToRgb(entry.hex)

      variable.setValueForMode(modeId, { r, g, b, a: 1 })
      totalCount++
    }
  }

  return totalCount
}

// ─── Plugin başlat ───────────────────────────────────────────────────────────

figma.showUI(__html__, {
  width: 340,
  height: 480,
  title: 'UISqueezy Sync',
})

// ─── Mesaj dinleyici ─────────────────────────────────────────────────────────

figma.ui.onmessage = async (msg: PluginMessage) => {
  if (msg.type === 'cancel') {
    figma.closePlugin()
    return
  }

  if (msg.type !== 'sync') return

  try {
    sendToUI({ type: 'progress', message: 'Tokenlar çekiliyor...' })

    const res = await fetch(
      `${msg.baseUrl}/api/v1/figma/tokens/${msg.projectId}`,
      {
        method: 'GET',
        headers: {
          'x-api-key': msg.apiKey,
          'Content-Type': 'application/json',
        },
      },
    )

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Bilinmeyen hata' }))
      sendToUI({
        type: 'error',
        message: err.message ?? `HTTP ${res.status} hatası`,
      })
      return
    }

    const tokens: TokenResponse = await res.json()

    sendToUI({ type: 'progress', message: 'Figma Variables oluşturuluyor...' })

    const count = await syncTokens(tokens)

    sendToUI({ type: 'success', count })
  } catch (err: any) {
    sendToUI({
      type: 'error',
      message: err?.message ?? 'Beklenmeyen bir hata oluştu',
    })
  }
}