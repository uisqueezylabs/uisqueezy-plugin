/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { usePlugin } from '@/hooks'
import { DevInspectScreen } from '@/screens/dev-mode/dev-inspect-screen'

/** Dev Mode's Inspect tab: the tokens the selected layers use. */
export function DevInspectRoute() {
  const { devMode, tokens } = usePlugin()
  return <DevInspectScreen selection={devMode.selection} copiedValue={tokens.copiedValue} onCopy={tokens.copy} />
}
