/// <reference types="@figma/plugin-typings" />

import type { PluginSession, StoredConfig } from '../types'
import type { SessionStore } from './api/client'
import { env } from './env'

/**
 * The plugin session lives under its own key, apart from the project config. Several plugin
 * windows (one per open Figma file) share clientStorage; writing the config must never put back
 * a refresh token that another window has already rotated.
 */
export const SESSION_STORAGE_KEY = `${env.storageKey}:session`

function normalizeConfig(config: StoredConfig): StoredConfig {
  const availableProjects = (config.availableProjects || [])
    .filter(project => project.deleted !== true && project.isActive !== false)
  const availableProjectIds = new Set(availableProjects.map(project => project.id))
  const storedProjects = availableProjectIds.size
    ? config.projects?.filter(project => availableProjectIds.has(project.projectId))
    : config.projects

  const projects = storedProjects?.length
    ? storedProjects
    : (config.session || availableProjectIds.size
      ? []
      : config.projectId && config.apiKey
      ? [{ projectId: config.projectId, apiKey: config.apiKey, projectName: config.projectName }]
      : [])

  const activeProjectId = config.activeProjectId || config.projectId || projects[0]?.projectId || ''
  const activeProject = projects.find(project => project.projectId === activeProjectId) || projects[0]

  return {
    projectId: activeProject?.projectId || config.projectId || '',
    apiKey: activeProject?.apiKey || config.apiKey || '',
    projectName: activeProject?.projectName || config.projectName || '',
    activeProjectId: activeProject?.projectId || activeProjectId,
    projects,
    session: config.session || null,
    availableProjects,
    capabilities: config.capabilities || null,
  }
}

function isSession(value: unknown): value is PluginSession {
  if (!value || typeof value !== 'object') return false
  const session = value as Partial<PluginSession>
  return typeof session.accessToken === 'string'
    && typeof session.refreshToken === 'string'
    && Boolean(session.user)
}

async function readRawConfig(): Promise<StoredConfig | null> {
  try {
    const raw = await figma.clientStorage.getAsync(env.storageKey)
    return raw ? (JSON.parse(raw as string) as StoredConfig) : null
  } catch {
    return null
  }
}

export async function loadSession(): Promise<PluginSession | null> {
  try {
    const raw = await figma.clientStorage.getAsync(SESSION_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw as string)
      return isSession(parsed) ? parsed : null
    }
  } catch {
    return null
  }

  // v1.0.22 and earlier kept the session inside the config: move it once.
  const legacy = (await readRawConfig())?.session
  if (!isSession(legacy)) return null
  await saveSession(legacy)
  return legacy
}

export async function saveSession(session: PluginSession): Promise<void> {
  await figma.clientStorage.setAsync(SESSION_STORAGE_KEY, JSON.stringify(session))
}

export async function clearSession(): Promise<void> {
  await figma.clientStorage.deleteAsync(SESSION_STORAGE_KEY)
  // Drop a legacy copy too, or loadSession would migrate it back.
  const raw = await readRawConfig()
  if (raw?.session) {
    await figma.clientStorage.setAsync(env.storageKey, JSON.stringify({ ...raw, session: null }))
  }
}

export const figmaSessionStore: SessionStore = {
  read: loadSession,
  write: saveSession,
  clear: clearSession,
}

/** Saves the project config. The session is not part of it: see saveSession. */
export async function saveConfig(config: StoredConfig): Promise<void> {
  const normalized = normalizeConfig(config)
  await figma.clientStorage.setAsync(env.storageKey, JSON.stringify({ ...normalized, session: null }))
}

export async function clearConfig(): Promise<void> {
  await figma.clientStorage.deleteAsync(env.storageKey)
}

/** Config with the current session attached (session from its own key). */
export async function loadConfig(): Promise<StoredConfig | null> {
  const session = await loadSession()
  const raw = await readRawConfig()
  if (!raw) return session ? normalizeConfig({ projectId: '', projects: [], session }) : null
  return normalizeConfig({ ...raw, session })
}
