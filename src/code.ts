// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

import { env } from './app/plugin/env'
import { pullAndPushToBackend } from './app/plugin/pull'
import { clearConfig, loadConfig, saveConfig } from './app/plugin/storage'
import { syncTokens } from './app/plugin/sync'
import { sendToUI } from './app/plugin/utils'
import type { PartialTokenResponse, TokenModule, TokenResponse } from './app/types'

figma.showUI(__html__, {
  width:  env.pluginWidth,
  height: env.pluginHeight,
  title:  env.pluginName,
})

async function fetchTokenModule(
  apiKey: string,
  projectId: string,
  module: TokenModule,
): Promise<PartialTokenResponse> {
  const endpoint = `${env.apiBaseUrl}/api/v1/figma/tokens/${projectId}/${module}`
  console.log('[UISqueezy] Fetch module request:', { module, endpoint })
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: {
      'x-api-key':    apiKey,
      'Content-Type': 'application/json',
    },
  })
  console.log('[UISqueezy] Fetch module response:', { module, status: res.status })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Unknown error' }))
    console.error('[UISqueezy] Fetch module error:', { module, status: res.status, error: err })
    throw new Error(err?.message ?? `HTTP ${res.status}`)
  }

  const response = await res.json()
  console.log('[UISqueezy] Fetch module success:', { module, keys: Object.keys(response.data || {}) })
  return response.data as PartialTokenResponse
}

async function fetchAllTokens(apiKey: string, projectId: string): Promise<TokenResponse> {
  const endpoint = `${env.apiBaseUrl}/api/v1/figma/tokens/${projectId}`
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: {
      'x-api-key':    apiKey,
      'Content-Type': 'application/json',
    },
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Unknown error' }))
    throw new Error(err?.message ?? `HTTP ${res.status}`)
  }

  const response = await res.json()
  return response.data as TokenResponse
}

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
      // Ignore invalid command payloads.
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

  if (msg.type === 'pull') {
    try {
      const count = await pullAndPushToBackend(msg.apiKey, msg.projectId, env.apiBaseUrl)
      sendToUI({ type: 'pull-success', count })
      figma.notify(`${count} variables synced to UISqueezy`, { timeout: 2000 })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected error'
      sendToUI({ type: 'error', message })
    }
    return
  }

  if (msg.type === 'fetch-module') {
    try {
      const tokens = await fetchTokenModule(msg.apiKey, msg.projectId, msg.module)
      sendToUI({ type: 'module-success', module: msg.module, tokens })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected error'
      sendToUI({ type: 'module-error', module: msg.module, message })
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

    console.log('[UISqueezy] Sync baseUrl:', env.apiBaseUrl)

    const tokens = await fetchAllTokens(msg.apiKey, msg.projectId)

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
