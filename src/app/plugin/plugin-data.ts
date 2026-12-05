// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/// <reference types="@figma/plugin-typings" />

import type { PushPullFormat } from '../../contract'

/**
 * pluginData keys a push v2 writes on each variable (figma-push-contract.md §2.2, §4), read back
 * by pull to put the item into the right array in the right format.
 */
export const PLUGIN_DATA_KEYS = {
  tokenId: 'uisqueezy.tokenId',
  group: 'uisqueezy.group',
  number: 'uisqueezy.number',
  pullFormat: 'uisqueezy.pullFormat',
} as const

/**
 * Collection pluginData: '1' when Figma refused to add a UISqueezy mode to the collection (plan
 * limit, e.g. Starter allows one mode). Push sets it, every later pull then sends
 * `modesLimited: true` so UISqueezy keeps the modes the file cannot hold instead of archiving them.
 * Push clears it once every mode fits again.
 */
export const MODES_LIMITED_DATA_KEY = 'uisqueezy.modesLimited'

const PULL_FORMATS: readonly PushPullFormat[] = ['px', 'number', 'hex', 'string']

export function readPullFormat(variable: Pick<Variable, 'getPluginData'>): PushPullFormat | undefined {
  const value = variable.getPluginData(PLUGIN_DATA_KEYS.pullFormat)
  return (PULL_FORMATS as readonly string[]).includes(value) ? (value as PushPullFormat) : undefined
}
