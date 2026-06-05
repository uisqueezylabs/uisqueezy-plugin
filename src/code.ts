// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

import { env } from './app/plugin/env'
import { pullAndPushToBackend } from './app/plugin/pull'
import { clearConfig, loadConfig, saveConfig } from './app/plugin/storage'
import { syncTokens } from './app/plugin/sync'
import { sendToUI } from './app/plugin/utils'
import type { TokenResponse } from './app/types'

figma.showUI(__html__, {
  width:  env.pluginWidth,
  height: env.pluginHeight,
  title:  env.pluginName,
})

async function init(): Promise<void> {
  let projectId   = ''
  let apiKey      = ''
  let projectName = ''

  const stored = await loadConfig()
  if (stored) {
    projectId   = stored.projectId
    apiKey      = stored.apiKey
    projectName = stored.projectName || ''
  }

  if (figma.command) {
    try {
      const data = JSON.parse(figma.command) as {
        projectId?:   string
        apiKey?:      string
        projectName?: string
      }
      if (data.projectId)   projectId   = data.projectId
      if (data.apiKey)      apiKey      = data.apiKey
      if (data.projectName) projectName = data.projectName
      if (projectId && apiKey) {
        await saveConfig({ projectId, apiKey, projectName })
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

figma.ui.onmessage = async function (msg: any) {
  if (msg.type === 'cancel') {
    figma.closePlugin()
    return
  }

  if (msg.type === 'copy') {
    figma.notify(msg.text + ' copied', { timeout: 1500 })
    return
  }

  if (msg.type === 'save-config') {
    await saveConfig({
      projectId:   msg.projectId,
      apiKey:      msg.apiKey,
      projectName: msg.projectName || '',
    })
    return
  }

  if (msg.type === 'disconnect') {
    await clearConfig()
    return
  }

  // ─── Pull: Figma → UISqueezy ──────────────────────────────────────────────
  if (msg.type === 'pull') {
    try {
      const count = await pullAndPushToBackend(msg.apiKey, msg.projectId, env.apiBaseUrl)
      sendToUI({ type: 'pull-success', count })
      figma.notify(`${count} variables synced to UISqueezy ✓`, { timeout: 2000 })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected error'
      sendToUI({ type: 'error', message })
    }
    return
  }

  if (msg.type !== 'sync') return

  try {
    sendToUI({ type: 'progress', message: 'Fetching tokens...' })

    await saveConfig({
      projectId:   msg.projectId,
      apiKey:      msg.apiKey,
      projectName: msg.projectName || '',
    })

    const endpoint = `${env.apiBaseUrl}/api/v1/figma/tokens/${msg.projectId}`
    console.log('[UISqueezy] Sync → baseUrl:', env.apiBaseUrl)
    console.log('[UISqueezy] Sync → endpoint:', endpoint)

    const res = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'x-api-key':    msg.apiKey,
        'Content-Type': 'application/json',
      },
    })

    console.log('[UISqueezy] Response status:', res.status)

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Unknown error' }))
      console.error('[UISqueezy] API error:', err)
      sendToUI({
        type:    'error',
        message: (err && err.message) ? err.message : `HTTP ${res.status}`,
      })
      return
    }

    const response = await res.json()
    const tokens: TokenResponse = response.data

    await saveConfig({
      projectId:   msg.projectId,
      apiKey:      msg.apiKey,
      projectName: tokens.projectName || msg.projectName || '',
    })

    const count = await syncTokens(tokens)
    sendToUI({ type: 'success', count, tokens })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected error'
    console.error('[UISqueezy] Sync error:', err)
    sendToUI({ type: 'error', message })
  }
}
