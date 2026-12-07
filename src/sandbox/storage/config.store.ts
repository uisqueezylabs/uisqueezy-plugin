/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { ISessionStore } from '@/api'
import type { IPluginSession, IStoredConfig } from '@/types'
import { env } from '../env'

/**
 * Reads and writes project config and the plugin session in `figma.clientStorage`.
 */
export class ConfigStore {
  /**
   * The plugin session lives under its own key, apart from the project config. Several plugin
   * windows (one per open Figma file) share clientStorage; writing the config must never put back
   * a refresh token that another window has already rotated.
   */
  static readonly SESSION_STORAGE_KEY = `${env.storageKey}:session`

  normalize(config: IStoredConfig): IStoredConfig {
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

  /** Reads the session; a session kept inside the config by v1.0.22 and earlier is moved once. */
  async loadSession(): Promise<IPluginSession | null> {
    try {
      const raw = await figma.clientStorage.getAsync(ConfigStore.SESSION_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw as string)
        return ConfigStore.isSession(parsed) ? parsed : null
      }
    } catch {
      return null
    }

    const legacy = (await this.readRawConfig())?.session
    if (!ConfigStore.isSession(legacy)) return null
    await this.saveSession(legacy)
    return legacy
  }

  async saveSession(session: IPluginSession): Promise<void> {
    await figma.clientStorage.setAsync(ConfigStore.SESSION_STORAGE_KEY, JSON.stringify(session))
  }

  /** Clears the legacy copy in the config too, or {@link ConfigStore.loadSession} would migrate it back. */
  async clearSession(): Promise<void> {
    await figma.clientStorage.deleteAsync(ConfigStore.SESSION_STORAGE_KEY)
    const raw = await this.readRawConfig()
    if (raw?.session) {
      await figma.clientStorage.setAsync(env.storageKey, JSON.stringify({ ...raw, session: null }))
    }
  }

  /** Saves the project config. The session is not part of it: see {@link ConfigStore.saveSession}. */
  async saveConfig(config: IStoredConfig): Promise<void> {
    const normalized = this.normalize(config)
    await figma.clientStorage.setAsync(env.storageKey, JSON.stringify({ ...normalized, session: null }))
  }

  async clearConfig(): Promise<void> {
    await figma.clientStorage.deleteAsync(env.storageKey)
  }

  /** True when the stored config still holds a project API key (plugin 1.0.22 and earlier). */
  async hasLegacyApiKey(): Promise<boolean> {
    const raw = (await this.readRawConfig()) as { apiKey?: unknown; projects?: Array<{ apiKey?: unknown }> } | null
    return Boolean(raw?.apiKey || raw?.projects?.some((project) => project?.apiKey))
  }

  /** Config with the current session attached (session from its own key). */
  async loadConfig(): Promise<IStoredConfig | null> {
    const session = await this.loadSession()
    const raw = await this.readRawConfig()
    if (!raw) return session ? this.normalize({ projectId: '', projects: [], session }) : null
    return this.normalize({ ...raw, session })
  }

  asSessionStore(): ISessionStore {
    return {
      read: () => this.loadSession(),
      write: (session) => this.saveSession(session),
      clear: () => this.clearSession(),
    }
  }

  private async readRawConfig(): Promise<IStoredConfig | null> {
    try {
      const raw = await figma.clientStorage.getAsync(env.storageKey)
      return raw ? (JSON.parse(raw as string) as IStoredConfig) : null
    } catch {
      return null
    }
  }

  private static isSession(value: unknown): value is IPluginSession {
    if (!value || typeof value !== 'object') return false
    const session = value as Partial<IPluginSession>
    return typeof session.accessToken === 'string' && typeof session.refreshToken === 'string' && Boolean(session.user)
  }
}

export const configStore = new ConfigStore()
export const figmaSessionStore: ISessionStore = configStore.asSessionStore()
