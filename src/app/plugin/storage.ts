/// <reference types="@figma/plugin-typings" />

import type { StoredConfig } from '../types'
import { env } from './env'

export async function saveConfig(config: StoredConfig): Promise<void> {
  await figma.clientStorage.setAsync(env.storageKey, JSON.stringify(config))
}

export async function clearConfig(): Promise<void> {
  await figma.clientStorage.deleteAsync(env.storageKey)
}

export async function loadConfig(): Promise<StoredConfig | null> {
  try {
    const raw = await figma.clientStorage.getAsync(env.storageKey)
    if (!raw) return null
    return JSON.parse(raw as string) as StoredConfig
  } catch {
    return null
  }
}
