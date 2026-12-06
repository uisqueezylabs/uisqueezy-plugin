// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { PluginBridge } from './plugin.bridge'

export { PluginBridge }

export const postToPlugin = PluginBridge.post.bind(PluginBridge)
