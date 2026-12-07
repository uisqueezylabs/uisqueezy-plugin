/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { PushPullFormat } from '@contract'
import { PLUGIN_DATA_KEYS } from './plugin-data.constants'

const PULL_FORMATS: readonly PushPullFormat[] = ['px', 'number', 'hex', 'string']

/**
 * Reads the pull-format pluginData written by push v2.
 */
export class PullFormatReader {
  static read(variable: Pick<Variable, 'getPluginData'>): PushPullFormat | undefined {
    const value = variable.getPluginData(PLUGIN_DATA_KEYS.pullFormat)
    return (PULL_FORMATS as readonly string[]).includes(value) ? (value as PushPullFormat) : undefined
  }
}
