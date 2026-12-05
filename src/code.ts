// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

import { PLUGIN_VERSION_HEADER, createApiClient } from './app/plugin/api/client'
import { SIGN_IN_REQUIRED_MESSAGE, isApiError, isReauthRequired, type ReauthRequiredError } from './app/plugin/api/errors'
import { runDeviceLogin } from './app/plugin/auth/device-login'
import { env } from './app/plugin/env'
import { gateAction, type GatedAction } from './app/plugin/permissions'
import { pullAndSend } from './app/plugin/pull'
import { pullHeadline, summarizePullResponse, type PullResponse } from './app/plugin/pull-report'
import {
  clearConfig,
  clearSession,
  figmaSessionStore,
  hasLegacyApiKey,
  loadConfig,
  saveConfig,
  saveSession,
} from './app/plugin/storage'
import { OUTDATED_ACK_MESSAGE } from './app/plugin/messages'
import { figmaPushApi } from './app/plugin/push/figma-api'
import { figmaPendingAckStore } from './app/plugin/push/pending-ack'
import {
  completePush,
  flushPendingAck,
  outdatedCount,
  preparePush,
  type PreparedPush,
  type PushContext,
  type PushSummary,
  type PushTransport,
} from './app/plugin/push/push'
import { reviewNeeded } from './app/plugin/push/review'
import { sendToUI } from './app/plugin/utils'
import type {
  OrganizationSummary,
  PartialTokenResponse,
  FigmaVariableCollectionDetail,
  FigmaVariableCollectionSummary,
  PluginMessage,
  PluginCapabilities,
  SyncMessage,
  ProjectConfig,
  ProjectSummary,
  StoredConfig,
  TokenModule,
  TokenResponse,
} from './app/types'

let storedConfig: StoredConfig | null = null
const LEGACY_KEY_REMOVED_NOTICE =
  'The plugin now connects with your UISqueezy account instead of a project API key. Sign in to continue.'
/** A pull is processed in one transaction on the server; give it longer than a normal request. */
const PULL_TIMEOUT_MS = 120_000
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

async function persistConfig(config: StoredConfig): Promise<StoredConfig> {
  storedConfig = config
  await saveConfig(config)
  return config
}

const emptyConfig = (): StoredConfig => ({ projectId: '', projects: [] })

const api = createApiClient({
  baseUrl: `${env.apiBaseUrl}/api/v1`,
  store: figmaSessionStore,
  onSessionEnded: handleSessionEnded,
  headers: { [PLUGIN_VERSION_HEADER]: env.pluginVersion },
  organizationId: () => storedConfig?.organizationId,
})

/**
 * Organizations the user belongs to, for the picker in Settings. Best effort: without the list the
 * plugin stays in the organization the session was authorized for.
 */
async function fetchOrganizations(): Promise<OrganizationSummary[]> {
  try {
    const organizations = await api.request<Array<{ id?: unknown; name?: unknown }>>('/organizations')
    return (Array.isArray(organizations) ? organizations : [])
      .filter((org): org is { id: string; name: string } => typeof org?.id === 'string' && typeof org?.name === 'string')
      .map(org => ({ id: org.id, name: org.name }))
  } catch (error) {
    if (isReauthRequired(error)) throw error
    console.warn('[UISqueezy] Organizations not loaded:', errorMessage(error))
    return storedConfig?.organizations || []
  }
}

/** The API client cleared the tokens: drop the signed-in state and send the UI to sign in. */
async function handleSessionEnded(error: ReauthRequiredError): Promise<void> {
  pendingPush = null
  if (storedConfig?.session) {
    await persistConfig({ ...storedConfig, session: null, availableProjects: [], capabilities: null })
  }
  sendToUI({ type: 'session-ended', message: error.message })
}

/** Generic error to the UI; a lost session was already reported as `session-ended`. */
function reportError(err: unknown): void {
  if (isReauthRequired(err)) return
  sendToUI({ type: 'error', message: errorMessage(err) })
}


/** Fresh capabilities of a project; the UI gets them too so its buttons follow role changes. */
async function refreshCapabilities(projectId: string): Promise<PluginCapabilities> {
  const capabilities = await api.request<PluginCapabilities>(`/plugin/projects/${projectId}/capabilities`)
  if (storedConfig && (storedConfig.activeProjectId || storedConfig.projectId) === projectId) {
    await persistConfig({ ...storedConfig, capabilities })
  }
  sendToUI({ type: 'capabilities-success', capabilities })
  return capabilities
}

/**
 * Checked on the main thread right before an action writes anything (Figma variables or
 * UISqueezy tokens): the role may have changed since the UI loaded its capabilities.
 */
async function assertActionAllowed(projectId: string, action: GatedAction): Promise<void> {
  if (!storedConfig?.session) throw new Error(SIGN_IN_REQUIRED_MESSAGE)
  const gate = gateAction(await refreshCapabilities(projectId), action)
  if (!gate.allowed) throw new Error(gate.message ?? 'This action is not allowed in this project.')
}

/** A 403 usually means the role changed: reload capabilities and explain with the gate message. */
async function explainForbidden(err: unknown, projectId: string, action: GatedAction): Promise<unknown> {
  if (!isApiError(err) || err.status !== 403 || !storedConfig?.session) return err
  try {
    const gate = gateAction(await refreshCapabilities(projectId), action)
    if (!gate.allowed && gate.message) return new Error(gate.message)
  } catch {
    // Keep the original 403 message.
  }
  return err
}

async function fetchProjectsAndCapabilities(preferredProjectId?: string) {
  // The backend quietly falls back to the active organization for one the user is not in, so the
  // picked organization is kept only while it is in the user's list.
  const organizations = await fetchOrganizations()
  const pickedOrganization = storedConfig?.organizationId
  if (pickedOrganization && !organizations.some(org => org.id === pickedOrganization)) {
    storedConfig = { ...(storedConfig || emptyConfig()), organizationId: '' }
  }
  const organizationId = storedConfig?.organizationId || storedConfig?.session?.user?.organizationId || ''

  const fetchedProjects = await api.request<ProjectSummary[]>('/plugin/projects')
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
    capabilities = await api.request<PluginCapabilities>(`/plugin/projects/${activeProject.id}/capabilities`)
  }

  const savedProjects = toSavedProjects(projects)

  await persistConfig({
    ...(storedConfig || emptyConfig()),
    projectId: activeProject?.id || '',
    projectName: activeProject?.name || '',
    activeProjectId: activeProject?.id || '',
    projects: savedProjects,
    availableProjects: projects,
    capabilities,
    organizations,
  })

  sendToUI({
    type: 'projects-success',
    projects,
    activeProjectId: activeProject?.id,
    capabilities,
    organizations,
    organizationId,
  })

  return { projects, activeProject, capabilities, organizations, organizationId }
}

/** Bumped by every sign in, sign out and disconnect; an older sign in loop then stops. */
let loginAttempt = 0

async function startPluginLogin(): Promise<void> {
  const attempt = ++loginAttempt
  const isCurrent = () => attempt === loginAttempt

  const result = await runDeviceLogin({
    baseUrl: `${env.apiBaseUrl}/api/v1`,
    openUrl: url => figma.openExternal(url),
    onProgress: message => {
      if (isCurrent()) sendToUI({ type: 'auth-progress', message })
    },
    isCancelled: () => !isCurrent(),
  })

  if (result.status === 'cancelled') return
  if (result.status !== 'authorized') {
    sendToUI({ type: 'auth-expired', message: result.message })
    return
  }

  // The tokens are handed out only once: store them before anything else can fail.
  await saveSession(result.session)
  storedConfig = { ...(storedConfig || emptyConfig()), session: result.session }

  const { projects, activeProject, capabilities, organizations, organizationId } = await fetchProjectsAndCapabilities()
  sendToUI({
    type: 'auth-success',
    session: result.session,
    projects,
    activeProjectId: activeProject?.id,
    capabilities,
    organizations,
    organizationId,
  })
  figma.notify('UISqueezy account connected', { timeout: 1800 })
}

async function fetchTokenModule(projectId: string, module: TokenModule): Promise<PartialTokenResponse> {
  return api.request<PartialTokenResponse>(`/plugin/tokens/${projectId}/${module}`)
}

const pushTransport: PushTransport = { request: (path, options) => api.request(path, options) }

/**
 * Sends a push ack that waited for credits or a connection. Best effort: called on start and
 * before a sync or pull of the project.
 */
async function flushPendingAckFor(projectId: string): Promise<void> {
  if (!projectId || !storedConfig?.session) return
  try {
    const outcome = await flushPendingAck(projectId, pushTransport, figmaPendingAckStore)
    // The stored ack is gone either way; the user syncs again to record the current state.
    if (outdatedCount(outcome?.result)) {
      figma.notify(OUTDATED_ACK_MESSAGE, { timeout: 5000 })
    } else if (outcome?.state === 'recorded') {
      figma.notify('An earlier sync is now recorded in UISqueezy', { timeout: 2000 })
    }
  } catch (err) {
    console.warn('[UISqueezy] Stored push ack not sent yet:', errorMessage(err))
  }
}

/** A push waiting for the user's decisions in the review panel. */
let pendingPush: { context: PushContext; prepared: PreparedPush; request: SyncMessage; preparedAt: number } | null = null
/** After this the file or UISqueezy may have moved on; the user syncs again for a fresh review. */
const REVIEW_TTL_MS = 10 * 60 * 1000

/** After a push: refresh the token list, project and capabilities, then tell the UI. */
async function finishSync(request: SyncMessage, summary: PushSummary): Promise<void> {
  // The token list the Variables screen shows (free; the push itself is done).
  const tokens = await fetchAllTokens(request.projectId).catch(() => null)
  const projectName = tokens?.projectName || request.projectName || ''
  await persistConfig({
    ...(storedConfig || emptyConfig()),
    projectId:   request.projectId,
    projectName,
    activeProjectId: request.activeProjectId || request.projectId,
    projects: upsertProject(storedConfig?.projects, { projectId: request.projectId, projectName }),
  })

  await fetchProjectsAndCapabilities(request.projectId).catch(() => undefined)
  sendToUI({
    type: 'success',
    count: summary.created + summary.updated + summary.unchanged,
    tokens,
    push: summary,
  })
  figma.notify(pushNotice(summary), { timeout: 2500 })
}

function pushNotice(summary: PushSummary): string {
  const written = summary.created + summary.updated
  if (summary.ack === 'pending_credits') return 'Figma updated. UISqueezy records the sync once credits are available.'
  if (summary.ack === 'pending_retry') return 'Figma updated. Recording the sync in UISqueezy will be retried.'
  if (!written) return 'Figma Variables are already up to date'
  return `${written} Figma variable${written === 1 ? '' : 's'} updated`
}

async function fetchAllTokens(projectId: string): Promise<TokenResponse> {
  return api.request<TokenResponse>(`/plugin/tokens/${projectId}`)
}

async function fetchFigmaCollections(projectId: string): Promise<FigmaVariableCollectionSummary[]> {
  if (!storedConfig?.session) {
    throw new Error('Please sign in to UISqueezy to view Figma collections.')
  }

  return api.request<FigmaVariableCollectionSummary[]>(`/plugin/collections/${projectId}`)
}

async function fetchFigmaCollectionDetail(
  projectId: string,
  collectionId: string,
): Promise<FigmaVariableCollectionDetail> {
  if (!storedConfig?.session) {
    throw new Error('Please sign in to UISqueezy to view Figma collections.')
  }

  return api.request<FigmaVariableCollectionDetail>(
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

  // Versions up to 1.0.22 could use a project API key; the plugin now signs in only.
  const removedApiKey = await hasLegacyApiKey()
  storedConfig = await loadConfig()
  if (removedApiKey) await persistConfig(storedConfig || emptyConfig()) // saving drops the key

  // "Open in Figma" from the web app passes the project to select: {"projectId": "…"}.
  if (figma.command) {
    try {
      const data = JSON.parse(figma.command) as { projectId?: string; projectName?: string }
      if (data.projectId) {
        const projectName = data.projectName || storedConfig?.projectName || ''
        await persistConfig({
          ...(storedConfig || emptyConfig()),
          projectId: data.projectId,
          projectName,
          activeProjectId: data.projectId,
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
      reportError(err)
    }
  }
  void flushPendingAckFor(storedConfig?.activeProjectId || storedConfig?.projectId || '')

  sendToUI({
    type: 'init',
    projectId: storedConfig?.projectId || '',
    projectName: storedConfig?.projectName || '',
    activeProjectId: storedConfig?.activeProjectId || storedConfig?.projectId || '',
    projects: storedConfig?.projects || [],
    session: storedConfig?.session || null,
    availableProjects: storedConfig?.availableProjects || [],
    capabilities: storedConfig?.capabilities || null,
    organizations: storedConfig?.organizations || [],
    organizationId: storedConfig?.organizationId || storedConfig?.session?.user?.organizationId || '',
    ...(removedApiKey && !storedConfig?.session ? { notice: LEGACY_KEY_REMOVED_NOTICE } : {}),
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
      reportError(err)
    }
    return
  }

  if (msg.type === 'plugin-logout') {
    loginAttempt++
    pendingPush = null
    // Ends this plugin session on the server (the web session stays) and clears the tokens.
    await api.logout()
    await persistConfig({
      projectId: storedConfig?.projectId || '',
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
      projectName: '',
      activeProjectId: '',
      projects: [],
      session: null,
      availableProjects: [],
      capabilities: null,
    })
    return
  }

  if (msg.type === 'select-organization') {
    if (!storedConfig?.session) return
    if (!storedConfig.organizations?.some(org => org.id === msg.organizationId)) return
    pendingPush = null
    await persistConfig({ ...storedConfig, organizationId: msg.organizationId })
    try {
      await fetchProjectsAndCapabilities()
    } catch (err) {
      reportError(err)
    }
    return
  }

  if (msg.type === 'save-config') {
    if (pendingPush?.context.projectId !== msg.projectId) pendingPush = null
    const project = storedConfig?.availableProjects?.find(item => item.id === msg.projectId)
    const projects = msg.projects || storedConfig?.projects || []

    await persistConfig({
      ...(storedConfig || emptyConfig()),
      projectId:   msg.projectId,
      projectName: msg.projectName || project?.name || '',
      activeProjectId: msg.activeProjectId || msg.projectId,
      projects,
    })

    if (storedConfig?.session && msg.projectId) {
      await fetchProjectsAndCapabilities(msg.projectId).catch(reportError)
    }
    return
  }

  if (msg.type === 'disconnect') {
    loginAttempt++
    pendingPush = null
    if (storedConfig?.session) await api.logout()
    await clearSession().catch(() => undefined)
    await clearConfig()
    storedConfig = null
    return
  }

  if (msg.type === 'pull') {
    try {
      let result: { count: number; response: PullResponse | undefined }
      // A waiting push ack first, so the backend knows the variables that push created.
      await flushPendingAckFor(msg.projectId)
      await assertActionAllowed(msg.projectId, 'pullFromFigma')
      result = await pullAndSend(msg.projectId, payload => api.request<PullResponse | undefined>(
        `/plugin/pull/${msg.projectId}`,
        { method: 'POST', body: payload, timeoutMs: PULL_TIMEOUT_MS },
      ))
      await fetchProjectsAndCapabilities(msg.projectId).catch(() => undefined)
      const report = summarizePullResponse(result.response, result.count)
      sendToUI({ type: 'pull-success', count: result.count, report })
      figma.notify(pullHeadline(report), { timeout: 2500 })
    } catch (err: unknown) {
      reportError(await explainForbidden(err, msg.projectId, 'pullFromFigma'))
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
      const tokens = await fetchTokenModule(msg.projectId, msg.module)
      if (tokens.projectName) {
        const projects = upsertProject(storedConfig?.projects, {
          projectId: msg.projectId,
          projectName: tokens.projectName,
        })
        await persistConfig({
          ...(storedConfig || emptyConfig()),
          projectId: msg.projectId,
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

  if (msg.type === 'push-cancel') {
    pendingPush = null
    return
  }

  if (msg.type === 'push-apply') {
    const prepared = pendingPush
    pendingPush = null
    if (!prepared || prepared.context.projectId !== msg.projectId || Date.now() - prepared.preparedAt > REVIEW_TTL_MS) {
      sendToUI({ type: 'error', message: 'This review has expired. Sync to Figma again to see the latest changes.' })
      return
    }
    try {
      // The role may have changed while the review was open.
      await assertActionAllowed(msg.projectId, 'syncToFigma')
      const summary = await completePush(prepared.context, prepared.prepared, msg.decisions)
      await finishSync(prepared.request, summary)
    } catch (err: unknown) {
      console.error('[UISqueezy] Sync error:', err)
      reportError(await explainForbidden(err, msg.projectId, 'syncToFigma'))
    }
    return
  }

  if (msg.type !== 'sync') return

  try {
    pendingPush = null
    // Before touching the Figma file: viewers cannot finish a push (the ack needs write access).
    await assertActionAllowed(msg.projectId, 'syncToFigma')

    await persistConfig({
      ...(storedConfig || emptyConfig()),
      projectId:   msg.projectId,
      projectName: msg.projectName || '',
      activeProjectId: msg.activeProjectId || msg.projectId,
      projects: msg.projects || storedConfig?.projects || [],
    })

    const context: PushContext = {
      projectId: msg.projectId,
      transport: pushTransport,
      figmaApi: figmaPushApi(),
      pendingAcks: figmaPendingAckStore,
      onProgress: message => sendToUI({ type: 'progress', message }),
    }
    const prepared = await preparePush(context)

    if (reviewNeeded(prepared.review)) {
      // Conflicts, deletions or unlinked variables: the user decides, nothing is written yet.
      pendingPush = { context, prepared, request: msg, preparedAt: Date.now() }
      sendToUI({ type: 'push-review', review: prepared.review })
      return
    }

    await finishSync(msg, await completePush(context, prepared))
  } catch (err: unknown) {
    console.error('[UISqueezy] Sync error:', err)
    reportError(await explainForbidden(err, msg.projectId, 'syncToFigma'))
  }
}
