/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { COLLECTION_PROJECT_DATA_KEY, MODES_LIMITED_DATA_KEY } from '../../figma'

export const COLLECTION_DATA_KEYS = {
  projectId: COLLECTION_PROJECT_DATA_KEY,
  collectionKey: 'uisqueezy.collectionKey',
  modesLimited: MODES_LIMITED_DATA_KEY,
} as const
