/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/**
 * pluginData keys a push v2 writes on each variable, read back by pull to put the item into the
 * right array in the right format.
 */
export const PLUGIN_DATA_KEYS = {
  tokenId: 'uisqueezy.tokenId',
  styleId: 'uisqueezy.styleId',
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

/**
 * Collection pluginData: the UISqueezy project a push v2 wrote the collection for. Read when the
 * file has no project link yet (see FileLink).
 */
export const COLLECTION_PROJECT_DATA_KEY = 'uisqueezy.projectId'
