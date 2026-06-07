/// <reference types="@figma/plugin-typings" />

import type { StoredConfig } from '../types'
import { env } from './env'

function normalizeConfig(config: StoredConfig): StoredConfig {
  const projects = config.projects?.length
    ? config.projects
    : (config.projectId && config.apiKey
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
    availableProjects: config.availableProjects || [],
    capabilities: config.capabilities || null,
  }
}

export async function saveConfig(config: StoredConfig): Promise<void> {
  await figma.clientStorage.setAsync(env.storageKey, JSON.stringify(normalizeConfig(config)))
}

export async function clearConfig(): Promise<void> {
  await figma.clientStorage.deleteAsync(env.storageKey)
}

export async function loadConfig(): Promise<StoredConfig | null> {
  try {
    const raw = await figma.clientStorage.getAsync(env.storageKey)
    if (!raw) return null
    return normalizeConfig(JSON.parse(raw as string) as StoredConfig)
  } catch {
    return null
  }
}
