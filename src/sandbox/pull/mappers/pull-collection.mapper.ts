/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IFigmaPullCollection } from '@contract'
import { MODES_LIMITED_DATA_KEY } from '../../figma'

/**
 * Maps a Figma collection to the pull payload collection shape.
 * `modesLimited` tells UISqueezy the file could not hold every mode, so it must not archive the
 * modes missing here.
 */
export class PullCollectionMapper {
  static toPullCollection(collection: VariableCollection): IFigmaPullCollection {
    return {
      id: collection.id,
      name: collection.name,
      defaultModeId: collection.defaultModeId,
      modes: collection.modes.map((mode) => ({ id: mode.modeId, name: mode.name })),
      ...(collection.getPluginData(MODES_LIMITED_DATA_KEY) === '1' ? { modesLimited: true } : {}),
    }
  }
}
