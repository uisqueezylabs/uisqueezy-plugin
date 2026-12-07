/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PluginBridge } from './plugin.bridge'

export { PluginBridge }

export const postToPlugin = PluginBridge.post.bind(PluginBridge)
