/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ApiClient, PLUGIN_VERSION_HEADER, type ReauthRequiredError } from '@/api'
import type { IProjectConfig, IStoredConfig } from '@/types'
import { env } from '../env'
import type { IPushTransport } from '../push'
import { configStore, figmaSessionStore } from '../storage'
import type { IPendingPush } from './interfaces'

/**
 * Shared mutable host session: config, login generation, pending push review, and API clients.
 */
export class HostContext {
  storedConfig: IStoredConfig | null = null
  /** Bumped by every sign in, sign out and disconnect; an older sign in loop then stops. */
  loginAttempt = 0
  pendingPush: IPendingPush | null = null

  readonly api: ApiClient
  readonly pushTransport: IPushTransport

  constructor(onSessionEnded: (error: ReauthRequiredError) => void) {
    this.api = new ApiClient({
      baseUrl: `${env.apiBaseUrl}/api/v1`,
      store: figmaSessionStore,
      onSessionEnded: (error) => void onSessionEnded(error),
      headers: { [PLUGIN_VERSION_HEADER]: env.pluginVersion },
      organizationId: () => this.storedConfig?.organizationId,
    })
    this.pushTransport = { request: (path, options) => this.api.request(path, options) }
  }

  emptyConfig(): IStoredConfig {
    return { projectId: '', projects: [] }
  }

  async persistConfig(config: IStoredConfig): Promise<IStoredConfig> {
    this.storedConfig = config
    await configStore.saveConfig(config)
    return config
  }

  upsertProject(projects: IProjectConfig[] | undefined, project: IProjectConfig): IProjectConfig[] {
    return [...(projects || []).filter((item) => item.projectId !== project.projectId), project]
  }

  bumpLoginAttempt(): number {
    this.loginAttempt += 1
    return this.loginAttempt
  }

  clearPendingPush(): void {
    this.pendingPush = null
  }
}
