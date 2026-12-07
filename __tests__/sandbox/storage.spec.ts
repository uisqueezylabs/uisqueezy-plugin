/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ConfigStore, configStore } from '@sandbox/storage'
import { session } from '@tests/helpers/fake-api'
import { beforeEach, describe, expect, it } from 'vitest'

const CONFIG_KEY = 'uisqueezy_config'
let storage: Map<string, unknown>

beforeEach(() => {
  storage = new Map()
  ;(globalThis as unknown as { figma: unknown }).figma = {
    clientStorage: {
      getAsync: async (key: string) => storage.get(key),
      setAsync: async (key: string, value: unknown) => {
        storage.set(key, value)
      },
      deleteAsync: async (key: string) => {
        storage.delete(key)
      },
    },
  }
})

const stored = (key: string) => JSON.parse(storage.get(key) as string)

describe('plugin storage', () => {
  it('drops a project API key left by 1.0.22 and earlier when the config is saved', async () => {
    storage.set(
      CONFIG_KEY,
      JSON.stringify({
        projectId: 'p1',
        apiKey: 'uisq_live_old',
        projectName: 'Acme',
        projects: [{ projectId: 'p1', apiKey: 'uisq_live_old', projectName: 'Acme' }],
      }),
    )

    expect(await configStore.hasLegacyApiKey()).toBe(true)
    await configStore.saveConfig((await configStore.loadConfig())!)

    expect(await configStore.hasLegacyApiKey()).toBe(false)
    expect(JSON.stringify(stored(CONFIG_KEY))).not.toContain('uisq_live_old')
    expect(stored(CONFIG_KEY).projects).toEqual([{ projectId: 'p1', projectName: 'Acme' }])
  })

  it('moves a session stored inside the 1.0.22 config to its own key, and never saves it back', async () => {
    storage.set(CONFIG_KEY, JSON.stringify({ projectId: 'p1', projects: [], session: session() }))

    expect(await configStore.loadSession()).toEqual(session())
    expect(stored(ConfigStore.SESSION_STORAGE_KEY)).toEqual(session())

    await configStore.saveConfig({ ...(await configStore.loadConfig())!, session: session({ refreshToken: 'stale' }) })
    expect(stored(CONFIG_KEY).session).toBeNull()
  })

  it('clearing the session also removes the legacy copy', async () => {
    storage.set(CONFIG_KEY, JSON.stringify({ projectId: 'p1', projects: [], session: session() }))
    await configStore.loadSession()

    await configStore.clearSession()

    expect(await configStore.loadSession()).toBeNull()
  })
})
