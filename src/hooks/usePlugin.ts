/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useContext } from 'react'
import { PluginContext } from './plugin-context'
import type { PluginController } from './usePluginController'

/** The plugin controller of the root route. Route components read it instead of a prop. */
export function usePlugin(): PluginController {
  const app = useContext(PluginContext)
  if (!app) throw new Error('usePlugin must be used inside the root route')
  return app
}
