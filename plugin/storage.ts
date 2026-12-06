/// <reference types="@figma/plugin-typings" />

import type { ISessionStore } from '@/api'
import type { IPluginSession, IStoredConfig } from '@/types'
import { env } from './env'

/**
 * The plugin session lives under its own key, apart from the project config. Several plugin
 * windows (one per open Figma file) share clientStorage; writing the config must never put back
 * a refresh token that another window has already rotated.
 */
export const SESSION_STORAGE_KEY = `${env.storageKey}:session`

function normalizeConfig(config: IStoredConfig): IStoredConfig {
  const availableProjects = (config.availableProjects || []).filter(
    (project) => project.deleted !== true && project.isActive !== false,
  )
  const availableProjectIds = new Set(availableProjects.map((project) => project.id))
  const storedProjects = availableProjectIds.size
    ? config.projects?.filter((project) => availableProjectIds.has(project.projectId))
    : config.projects

  const projects = (storedProjects || []).map((project) => ({
    projectId: project.projectId,
    projectName: project.projectName,
  }))

  const activeProjectId = config.activeProjectId || config.projectId || projects[0]?.projectId || ''
  const activeProject = projects.find((project) => project.projectId === activeProjectId) || projects[0]

  return {
    projectId: activeProject?.projectId || config.projectId || '',
    projectName: activeProject?.projectName || config.projectName || '',
    activeProjectId: activeProject?.projectId || activeProjectId,
    projects,
    session: config.session || null,
    availableProjects,
    capabilities: config.capabilities || null,
    organizationId: config.organizationId || '',
    organizations: (config.organizations || []).map((org) => ({ id: org.id, name: org.name })),
  }
}

function isSession(value: unknown): value is IPluginSession {
  if (!value || typeof value !== 'object') return false
  const session = value as Partial<IPluginSession>
  return typeof session.accessToken === 'string' && typeof session.refreshToken === 'string' && Boolean(session.user)
}

async function readRawConfig(): Promise<IStoredConfig | null> {
  try {
    const raw = await figma.clientStorage.getAsync(env.storageKey)
    return raw ? (JSON.parse(raw as string) as IStoredConfig) : null
  } catch {
    return null
  }
}

/** Reads the session; a session kept inside the config by v1.0.22 and earlier is moved once. */
export async function loadSession(): Promise<IPluginSession | null> {
  try {
    const raw = await figma.clientStorage.getAsync(SESSION_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw as string)
      return isSession(parsed) ? parsed : null
    }
  } catch {
    return null
  }

  const legacy = (await readRawConfig())?.session
  if (!isSession(legacy)) return null
  await saveSession(legacy)
  return legacy
}

export async function saveSession(session: IPluginSession): Promise<void> {
  await figma.clientStorage.setAsync(SESSION_STORAGE_KEY, JSON.stringify(session))
}

/** Clears the legacy copy in the config too, or {@link loadSession} would migrate it back. */
export async function clearSession(): Promise<void> {
  await figma.clientStorage.deleteAsync(SESSION_STORAGE_KEY)
  const raw = await readRawConfig()
  if (raw?.session) {
    await figma.clientStorage.setAsync(env.storageKey, JSON.stringify({ ...raw, session: null }))
  }
}

export const figmaSessionStore: ISessionStore = {
  read: loadSession,
  write: saveSession,
  clear: clearSession,
}

/** Saves the project config. The session is not part of it: see saveSession. */
export async function saveConfig(config: IStoredConfig): Promise<void> {
  const normalized = normalizeConfig(config)
  await figma.clientStorage.setAsync(env.storageKey, JSON.stringify({ ...normalized, session: null }))
}

export async function clearConfig(): Promise<void> {
  await figma.clientStorage.deleteAsync(env.storageKey)
}

/** True when the stored config still holds a project API key (plugin 1.0.22 and earlier). */
export async function hasLegacyApiKey(): Promise<boolean> {
  const raw = (await readRawConfig()) as { apiKey?: unknown; projects?: Array<{ apiKey?: unknown }> } | null
  return Boolean(raw?.apiKey || raw?.projects?.some((project) => project?.apiKey))
}

/** Config with the current session attached (session from its own key). */
export async function loadConfig(): Promise<IStoredConfig | null> {
  const session = await loadSession()
  const raw = await readRawConfig()
  if (!raw) return session ? normalizeConfig({ projectId: '', projects: [], session }) : null
  return normalizeConfig({ ...raw, session })
}
