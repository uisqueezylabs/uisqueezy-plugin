/// <reference types="@figma/plugin-typings" />

import { StoredConfig } from "../types"


const STORAGE_KEY = 'uisqueezy_config'

export async function saveConfig(config: StoredConfig): Promise<void> {
  await figma.clientStorage.setAsync(STORAGE_KEY, JSON.stringify(config))
}

export async function loadConfig(): Promise<StoredConfig | null> {
  try {
    const raw = await figma.clientStorage.getAsync(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw as string) as StoredConfig
  } catch {
    return null
  }
}