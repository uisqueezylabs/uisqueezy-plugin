/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { usePlugin } from '@/hooks'
import { DesignTokensScreen } from '@/screens/design-tokens/design-tokens-screen'
import { tokenEditAccess } from '@/screens/design-tokens/utils'
import { VariablesScreen } from '@/screens/variables/variables-screen'

/** The Variables screen, fed from the plugin controller. */
export function VariablesRoute() {
  const app = usePlugin()
  const { config, sync, tokens, collections, designTokens, actions } = app
  if (designTokens.enabled) {
    return (
      <DesignTokensScreen
        key={`variables:${designTokens.focus?.collectionId ?? ''}:${designTokens.focus?.name ?? ''}`}
        tab="all"
        isPulling={sync.status === 'pulling'}
        onPull={actions.pullFromFigma}
        view={designTokens.view}
        status={designTokens.status}
        error={designTokens.error}
        fetchedAt={designTokens.fetchedAt}
        source={designTokens.source ?? 'figma'}
        progress={designTokens.progress}
        onLoad={designTokens.load}
        onRefresh={designTokens.refresh}
        onReload={designTokens.reload}
        edit={tokenEditAccess(designTokens.source, config)}
        onCopy={tokens.copy}
        copiedValue={tokens.copiedValue}
        focus={designTokens.focus}
      />
    )
  }

  return (
    <VariablesScreen
      tokens={tokens.tokens}
      onCopy={tokens.copy}
      copiedValue={tokens.copiedValue}
      moduleCache={tokens.moduleCache}
      onLoadCollection={tokens.loadModule}
      isAuthenticated={app.isAuthenticated}
      onSignIn={actions.signIn}
      figmaCollections={collections.collections}
    />
  )
}
