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
import type { PartialTokenResponse, ProjectConfig, TokenModule, TokenResponse } from './app/types'

figma.showUI(__html__, {
  width:  env.pluginWidth,
  height: env.pluginHeight,
  title:  env.pluginName,
})

function upsertProject(projects: ProjectConfig[] | undefined, project: ProjectConfig): ProjectConfig[] {
  return [
    ...(projects || []).filter(item => item.projectId !== project.projectId),
    project,
  ]
}

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message
  if (typeof err === 'string') return err
  if (err && typeof err === 'object' && 'message' in err) {
    const message = (err as { message?: unknown }).message
    if (typeof message === 'string') return message
  }

  try {
    return JSON.stringify(err)
  } catch {
    return 'Unexpected error'
  }
}

async function responseError(res: Response): Promise<string> {
  const text = await res.text().catch(() => '')
  if (!text) return `HTTP ${res.status}`

  try {
    const parsed = JSON.parse(text)
    return parsed?.message || parsed?.data?.message || parsed?.error || text
  } catch {
    return text
  }
}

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
    const message = await responseError(res)
    console.error('[UISqueezy] Fetch module error:', { module, status: res.status, message })
    throw new Error(message)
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
    throw new Error(await responseError(res))
  }

  const response = await res.json()
  return response.data as TokenResponse
}

async function init(): Promise<void> {
  let projectId   = ''
  let apiKey      = ''
  let projectName = ''
  let projects: ProjectConfig[] = []
  let activeProjectId = ''

  const stored = await loadConfig()
  if (stored) {
    projectId   = stored.projectId
    apiKey      = stored.apiKey
    projectName = stored.projectName || ''
    projects = stored.projects || []
    activeProjectId = stored.activeProjectId || stored.projectId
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
        const nextProject = { projectId, apiKey, projectName }
        projects = [
          ...projects.filter(project => project.projectId !== projectId),
          nextProject,
        ]
        activeProjectId = projectId
        await saveConfig({ projectId, apiKey, projectName, activeProjectId, projects })
      }
    } catch {
      // Ignore invalid command payloads.
    }
  }

  if (projectId || apiKey) {
    sendToUI({ type: 'init', projectId, apiKey, projectName, activeProjectId, projects })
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
      activeProjectId: msg.activeProjectId || msg.projectId,
      projects: msg.projects,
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
      const message = errorMessage(err)
      sendToUI({ type: 'error', message })
    }
    return
  }

  if (msg.type === 'fetch-module') {
    try {
      const tokens = await fetchTokenModule(msg.apiKey, msg.projectId, msg.module)
      if (tokens.projectName) {
        const stored = await loadConfig()
        const projects = upsertProject(stored?.projects, {
          projectId: msg.projectId,
          apiKey: msg.apiKey,
          projectName: tokens.projectName,
        })
        await saveConfig({
          projectId: msg.projectId,
          apiKey: msg.apiKey,
          projectName: tokens.projectName,
          activeProjectId: stored?.activeProjectId || msg.projectId,
          projects,
        })
      }
      sendToUI({ type: 'module-success', module: msg.module, projectId: msg.projectId, tokens })
    } catch (err: unknown) {
      const message = errorMessage(err)
      sendToUI({ type: 'module-error', module: msg.module, projectId: msg.projectId, message })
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
      activeProjectId: msg.activeProjectId || msg.projectId,
      projects: msg.projects,
    })

    console.log('[UISqueezy] Sync baseUrl:', env.apiBaseUrl)

    const tokens = await fetchAllTokens(msg.apiKey, msg.projectId)

    const projects = upsertProject(msg.projects, {
      projectId: msg.projectId,
      apiKey: msg.apiKey,
      projectName: tokens.projectName || msg.projectName || '',
    })

    await saveConfig({
      projectId:   msg.projectId,
      apiKey:      msg.apiKey,
      projectName: tokens.projectName || msg.projectName || '',
      activeProjectId: msg.activeProjectId || msg.projectId,
      projects,
    })

    const count = await syncTokens(tokens, msg.projectId, tokens.projectName || msg.projectName)
    sendToUI({ type: 'success', count, tokens })
  } catch (err: unknown) {
    const message = errorMessage(err)
    console.error('[UISqueezy] Sync error:', err)
    sendToUI({ type: 'error', message })
  }
}
