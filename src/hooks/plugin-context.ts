/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { createContext } from 'react'
import type { PluginController } from './usePluginController'

/** The plugin controller, provided once by the root route and read with `usePlugin`. */
export const PluginContext = createContext<PluginController | null>(null)
