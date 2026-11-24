// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

import { env } from './app/plugin/env'
import { pullAndPushToBackend, pullAndPushToBackendAuthenticated } from './app/plugin/pull'
import { clearConfig, loadConfig, saveConfig } from './app/plugin/storage'
import { syncTokens } from './app/plugin/sync'
import { sendToUI } from './app/plugin/utils'
import type {
  PartialTokenResponse,
  FigmaVariableCollectionDetail,
  FigmaVariableCollectionSummary,
  PluginMessage,
  PluginCapabilities,
  PluginSession,
  ProjectConfig,
  ProjectSummary,
  StoredConfig,
  TokenModule,
  TokenResponse,
} from './app/types'

let storedConfig: StoredConfig | null = null
const uiSizeStorageKey = `${env.storageKey}:ui-size`

interface UISize {
  width: number
  height: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}

function normalizeUISize(size: Partial<UISize> | null | undefined): UISize {
  return {
    width: clamp(size?.width || env.pluginWidth, env.pluginMinWidth, env.pluginMaxWidth),
    height: clamp(size?.height || env.pluginHeight, env.pluginMinHeight, env.pluginMaxHeight),
  }
}

async function loadUISize(): Promise<UISize> {
  const size = await figma.clientStorage.getAsync(uiSizeStorageKey).catch(() => null)
  return normalizeUISize(size)
}

async function saveUISize(size: UISize): Promise<void> {
  await figma.clientStorage.setAsync(uiSizeStorageKey, normalizeUISize(size)).catch(() => undefined)
}

function upsertProject(projects: ProjectConfig[] | undefined, project: ProjectConfig): ProjectConfig[] {
  return [
    ...(projects || []).filter(item => item.projectId !== project.projectId),
    project,
  ]
}

function filterAccessibleProjects(projects: ProjectSummary[]): ProjectSummary[] {
  return projects.filter(project => project.deleted !== true && project.isActive !== false)
}

function toSavedProjects(projects: ProjectSummary[]): ProjectConfig[] {
  return projects.map(project => ({
    projectId: project.id,
    projectName: project.name,
  }))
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

function unwrapApiData<T>(response: unknown): T {
  if (response && typeof response === 'object' && 'data' in response) {
    return (response as { data: T }).data
  }
  return response as T
}

async function readJson<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(await responseError(res))
  return unwrapApiData<T>(await res.json())
}

async function persistConfig(config: StoredConfig): Promise<StoredConfig> {
  storedConfig = config
  await saveConfig(config)
  return config
}

async function saveSession(session: PluginSession): Promise<StoredConfig> {
  return persistConfig({
    ...(storedConfig || { projectId: '', apiKey: '', projects: [] }),
    session,
  })
}

async function refreshSession(session: PluginSession): Promise<PluginSession | null> {
  const res = await fetch(`${env.apiBaseUrl}/api/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  })

  if (!res.ok) return null

  const data = unwrapApiData<{ accessToken: string; refreshToken?: string }>(await res.json())
  const nextSession = {
    ...session,
    accessToken: data.accessToken,
    refreshToken: data.refreshToken || session.refreshToken,
  }

  await saveSession(nextSession)
  return nextSession
}

async function authenticatedFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const session = storedConfig?.session
  if (!session?.accessToken) throw new Error('Please sign in to UISqueezy first.')
  const organizationId = session.user.organizationId

  const res = await fetch(`${env.apiBaseUrl}/api/v1${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(organizationId ? { 'x-organization-id': organizationId } : {}),
      ...((options.headers as Record<string, string>) || {}),
      Authorization: `Bearer ${session.accessToken}`,
    },
  })

  if (res.status === 401 && retry) {
    const refreshed = await refreshSession(session)
    if (refreshed) return authenticatedFetch<T>(endpoint, options, false)
    await persistConfig({ ...(storedConfig || { projectId: '', apiKey: '', projects: [] }), session: null })
    throw new Error('Session expired. Please sign in again.')
  }

  return readJson<T>(res)
}

async function fetchProjectsAndCapabilities(preferredProjectId?: string) {
  const fetchedProjects = await authenticatedFetch<ProjectSummary[]>('/plugin/projects')
  const projects = filterAccessibleProjects(fetchedProjects)
  console.log('[UISqueezy] Accessible projects loaded:', {
    fetched: fetchedProjects.length,
    visible: projects.length,
  })
  const legacyProjectId = storedConfig?.projectId || storedConfig?.activeProjectId || ''
  const activeProject =
    projects.find(project => project.id === preferredProjectId)
    || projects.find(project => project.id === storedConfig?.activeProjectId)
    || projects.find(project => project.id === legacyProjectId)
    || projects[0]

  let capabilities: PluginCapabilities | null = null
  if (activeProject?.id) {
    capabilities = await authenticatedFetch<PluginCapabilities>(`/plugin/projects/${activeProject.id}/capabilities`)
  }

  const savedProjects = toSavedProjects(projects)

  await persistConfig({
    ...(storedConfig || { projectId: '', apiKey: '', projects: [] }),
    projectId: activeProject?.id || '',
    projectName: activeProject?.name || '',
    activeProjectId: activeProject?.id || '',
    projects: savedProjects,
    availableProjects: projects,
    capabilities,
  })

  sendToUI({
    type: 'projects-success',
    projects,
    activeProjectId: activeProject?.id,
    capabilities,
  })

  return { projects, activeProject, capabilities }
}

async function startPluginLogin(): Promise<void> {
  sendToUI({ type: 'auth-progress', message: 'Opening UISqueezy sign in...' })

  let sessionRes: Response
  try {
    sessionRes = await Promise.race([
      fetch(`${env.apiBaseUrl}/api/v1/plugin/auth/sessions`, {
        method: 'POST',
        body: JSON.stringify({}),
        headers: { 'Content-Type': 'application/json' },
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 20000)),
    ])
  } catch (err) {
    console.error('[UISqueezy] Plugin sign in request failed:', env.apiBaseUrl, err)
    throw new Error('Could not reach UISqueezy. Check your connection and try again.')
  }
  const authSession = await readJson<{
    sessionId: string
    userCode: string
    verificationUrl: string
    expiresAt: string
    pollInterval: number
  }>(sessionRes)

  figma.openExternal(authSession.verificationUrl)

  const startedAt = Date.now()
  const intervalMs = Math.max(authSession.pollInterval || 2, 1) * 1000

  while (Date.now() - startedAt < 10 * 60 * 1000) {
    await new Promise(resolve => setTimeout(resolve, intervalMs))
    const pollRes = await fetch(`${env.apiBaseUrl}/api/v1/plugin/auth/sessions/${authSession.sessionId}`)
    const poll = await readJson<{
      status: 'pending' | 'authorized' | 'expired'
      accessToken?: string
      refreshToken?: string
      user?: PluginSession['user']
    }>(pollRes)

    if (poll.status === 'pending') {
      sendToUI({ type: 'auth-progress', message: 'Waiting for browser approval...' })
      continue
    }

    if (poll.status === 'expired') {
      sendToUI({ type: 'auth-expired', message: 'Sign in expired. Please try again.' })
      return
    }

    if (!poll.accessToken || !poll.refreshToken || !poll.user) {
      throw new Error('Plugin authorization response is incomplete.')
    }

    const session: PluginSession = {
      accessToken: poll.accessToken,
      refreshToken: poll.refreshToken,
      user: poll.user,
    }
    await saveSession(session)
    const { projects, activeProject, capabilities } = await fetchProjectsAndCapabilities()

    sendToUI({
      type: 'auth-success',
      session,
      projects,
      activeProjectId: activeProject?.id,
      capabilities,
    })
    figma.notify('UISqueezy account connected', { timeout: 1800 })
    return
  }

  sendToUI({ type: 'auth-expired', message: 'Sign in expired. Please try again.' })
}

async function fetchTokenModule(
  apiKey: string | undefined,
  projectId: string,
  module: TokenModule,
): Promise<PartialTokenResponse> {
  if (storedConfig?.session) {
    console.log('[UISqueezy] Authenticated module request:', { module, projectId })
    return authenticatedFetch<PartialTokenResponse>(`/plugin/tokens/${projectId}/${module}`)
  }

  if (!apiKey) throw new Error('Please sign in to UISqueezy first.')

  const endpoint = `${env.apiBaseUrl}/api/v1/figma/tokens/${projectId}/${module}`
  console.log('[UISqueezy] Legacy module request:', { module, endpoint })
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: {
      'x-api-key':    apiKey,
      'Content-Type': 'application/json',
    },
  })

  return readJson<PartialTokenResponse>(res)
}

async function fetchAllTokens(apiKey: string | undefined, projectId: string): Promise<TokenResponse> {
  if (storedConfig?.session) {
    return authenticatedFetch<TokenResponse>(`/plugin/tokens/${projectId}`)
  }

  if (!apiKey) throw new Error('Please sign in to UISqueezy first.')

  const endpoint = `${env.apiBaseUrl}/api/v1/figma/tokens/${projectId}`
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: {
      'x-api-key':    apiKey,
      'Content-Type': 'application/json',
    },
  })

  return readJson<TokenResponse>(res)
}

async function fetchFigmaCollections(projectId: string): Promise<FigmaVariableCollectionSummary[]> {
  if (!storedConfig?.session) {
    throw new Error('Please sign in to UISqueezy to view Figma collections.')
  }

  return authenticatedFetch<FigmaVariableCollectionSummary[]>(`/plugin/collections/${projectId}`)
}

async function fetchFigmaCollectionDetail(
  projectId: string,
  collectionId: string,
): Promise<FigmaVariableCollectionDetail> {
  if (!storedConfig?.session) {
    throw new Error('Please sign in to UISqueezy to view Figma collections.')
  }

  return authenticatedFetch<FigmaVariableCollectionDetail>(
    `/plugin/collections/${projectId}/${collectionId}`,
  )
}

async function init(): Promise<void> {
  const uiSize = await loadUISize()
  figma.showUI(__html__, {
    width:  uiSize.width,
    height: uiSize.height,
    title:  env.pluginName,
    // Figma'nın açık/koyu temasını izle: html.figma-dark sınıfı ui.css'teki koyu rolleri açar
    themeColors: true,
  })

  storedConfig = await loadConfig()

  if (figma.command) {
    try {
      const data = JSON.parse(figma.command) as {
        projectId?:   string
        apiKey?:      string
        projectName?: string
      }
      if (data.projectId || data.apiKey) {
        const projectId = data.projectId || storedConfig?.projectId || ''
        const apiKey = data.apiKey || storedConfig?.apiKey || ''
        const projectName = data.projectName || storedConfig?.projectName || ''
        const projects = projectId && apiKey
          ? upsertProject(storedConfig?.projects, { projectId, apiKey, projectName })
          : (storedConfig?.projects || [])

        await persistConfig({
          ...(storedConfig || { projectId: '', apiKey: '', projects: [] }),
          projectId,
          apiKey,
          projectName,
          activeProjectId: projectId,
          projects,
        })
      }
    } catch {
      // Ignore invalid command payloads.
    }
  }

  if (storedConfig?.session) {
    try {
      await fetchProjectsAndCapabilities(storedConfig.activeProjectId || storedConfig.projectId)
    } catch (err) {
      sendToUI({ type: 'error', message: errorMessage(err) })
    }
  }

  sendToUI({
    type: 'init',
    projectId: storedConfig?.projectId || '',
    apiKey: storedConfig?.apiKey || '',
    projectName: storedConfig?.projectName || '',
    activeProjectId: storedConfig?.activeProjectId || storedConfig?.projectId || '',
    projects: storedConfig?.projects || [],
    session: storedConfig?.session || null,
    availableProjects: storedConfig?.availableProjects || [],
    capabilities: storedConfig?.capabilities || null,
  })
}

init()

figma.ui.onmessage = async function (msg: PluginMessage) {
  if (msg.type === 'resize-ui') {
    const size = normalizeUISize({ width: msg.width, height: msg.height })
    figma.ui.resize(size.width, size.height)
    if (msg.persist) await saveUISize(size)
    return
  }

  if (msg.type === 'cancel') {
    figma.closePlugin()
    return
  }

  if (msg.type === 'copy') {
    figma.notify(msg.text + ' copied', { timeout: 1500 })
    return
  }

  if (msg.type === 'start-plugin-login') {
    try {
      await startPluginLogin()
    } catch (err: unknown) {
      sendToUI({ type: 'error', message: errorMessage(err) })
    }
    return
  }

  if (msg.type === 'plugin-logout') {
    await persistConfig({
      projectId: storedConfig?.projectId || '',
      apiKey: storedConfig?.apiKey || '',
      projectName: '',
      activeProjectId: '',
      projects: [],
      session: null,
      availableProjects: [],
      capabilities: null,
    })
    sendToUI({
      type: 'init',
      projectId: '',
      apiKey: '',
      projectName: '',
      activeProjectId: '',
      projects: [],
      session: null,
      availableProjects: [],
      capabilities: null,
    })
    return
  }

  if (msg.type === 'save-config') {
    const project = storedConfig?.availableProjects?.find(item => item.id === msg.projectId)
    const projects = msg.projects || storedConfig?.projects || []

    await persistConfig({
      ...(storedConfig || { projectId: '', apiKey: '', projects: [] }),
      projectId:   msg.projectId,
      apiKey:      msg.apiKey || storedConfig?.apiKey || '',
      projectName: msg.projectName || project?.name || '',
      activeProjectId: msg.activeProjectId || msg.projectId,
      projects,
    })

    if (storedConfig?.session && msg.projectId) {
      await fetchProjectsAndCapabilities(msg.projectId)
    }
    return
  }

  if (msg.type === 'disconnect') {
    await clearConfig()
    storedConfig = null
    return
  }

  if (msg.type === 'pull') {
    try {
      let count: number
      if (storedConfig?.session) {
        await authenticatedFetch<PluginCapabilities>(`/plugin/projects/${msg.projectId}/capabilities`)
        count = await pullAndPushToBackendAuthenticated(storedConfig.session.accessToken, msg.projectId, env.apiBaseUrl)
      } else {
        count = await pullAndPushToBackend(msg.apiKey, msg.projectId, env.apiBaseUrl)
      }
      await fetchProjectsAndCapabilities(msg.projectId).catch(() => undefined)
      sendToUI({ type: 'pull-success', count })
      figma.notify(`${count} variables synced to UISqueezy`, { timeout: 2000 })
    } catch (err: unknown) {
      sendToUI({ type: 'error', message: errorMessage(err) })
    }
    return
  }

  if (msg.type === 'fetch-collections') {
    try {
      const collections = await fetchFigmaCollections(msg.projectId)
      sendToUI({ type: 'collections-success', projectId: msg.projectId, collections })
    } catch (err: unknown) {
      sendToUI({
        type: 'collections-error',
        projectId: msg.projectId,
        message: errorMessage(err),
      })
    }
    return
  }

  if (msg.type === 'fetch-collection-detail') {
    try {
      const collection = await fetchFigmaCollectionDetail(msg.projectId, msg.collectionId)
      sendToUI({
        type: 'collection-detail-success',
        projectId: msg.projectId,
        collectionId: msg.collectionId,
        collection,
      })
    } catch (err: unknown) {
      sendToUI({
        type: 'collections-error',
        projectId: msg.projectId,
        collectionId: msg.collectionId,
        message: errorMessage(err),
      })
    }
    return
  }

  if (msg.type === 'fetch-module') {
    try {
      const tokens = await fetchTokenModule(msg.apiKey, msg.projectId, msg.module)
      if (tokens.projectName) {
        const projects = upsertProject(storedConfig?.projects, {
          projectId: msg.projectId,
          apiKey: msg.apiKey,
          projectName: tokens.projectName,
        })
        await persistConfig({
          ...(storedConfig || { projectId: '', apiKey: '', projects: [] }),
          projectId: msg.projectId,
          apiKey: msg.apiKey || storedConfig?.apiKey || '',
          projectName: tokens.projectName,
          activeProjectId: storedConfig?.activeProjectId || msg.projectId,
          projects,
        })
      }
      sendToUI({ type: 'module-success', module: msg.module, projectId: msg.projectId, tokens })
    } catch (err: unknown) {
      sendToUI({ type: 'module-error', module: msg.module, projectId: msg.projectId, message: errorMessage(err) })
    }
    return
  }

  if (msg.type !== 'sync') return

  try {
    sendToUI({ type: 'progress', message: 'Fetching tokens...' })

    await persistConfig({
      ...(storedConfig || { projectId: '', apiKey: '', projects: [] }),
      projectId:   msg.projectId,
      apiKey:      msg.apiKey || storedConfig?.apiKey || '',
      projectName: msg.projectName || '',
      activeProjectId: msg.activeProjectId || msg.projectId,
      projects: msg.projects || storedConfig?.projects || [],
    })

    const tokens = await fetchAllTokens(msg.apiKey, msg.projectId)
    const projects = upsertProject(storedConfig?.projects, {
      projectId: msg.projectId,
      apiKey: msg.apiKey,
      projectName: tokens.projectName || msg.projectName || '',
    })

    await persistConfig({
      ...(storedConfig || { projectId: '', apiKey: '', projects: [] }),
      projectId:   msg.projectId,
      apiKey:      msg.apiKey || storedConfig?.apiKey || '',
      projectName: tokens.projectName || msg.projectName || '',
      activeProjectId: msg.activeProjectId || msg.projectId,
      projects,
    })

    const count = await syncTokens(tokens, msg.projectId, tokens.projectName || msg.projectName)
    await fetchProjectsAndCapabilities(msg.projectId).catch(() => undefined)
    sendToUI({ type: 'success', count, tokens })
  } catch (err: unknown) {
    console.error('[UISqueezy] Sync error:', err)
    sendToUI({ type: 'error', message: errorMessage(err) })
  }
}
