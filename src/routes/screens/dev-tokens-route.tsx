/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { usePlugin } from '@/hooks'
import { DevTokensScreen } from '@/screens/dev-mode/dev-tokens-screen'

/** Dev Mode's Tokens tab: every token of the file with its code name. */
export function DevTokensRoute() {
  const { designTokens, devMode, tokens } = usePlugin()
  return (
    <DevTokensScreen
      view={designTokens.view}
      status={designTokens.status}
      error={designTokens.error}
      names={devMode.names}
      copiedValue={tokens.copiedValue}
      onCopy={tokens.copy}
      onRetry={designTokens.refresh}
    />
  )
}
