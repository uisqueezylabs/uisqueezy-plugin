/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { usePlugin } from '@/hooks'
import { CollectionsScreen } from '@/screens/collections/collections-screen'
import { DesignTokensScreen } from '@/screens/design-tokens/design-tokens-screen'
import { tokenEditAccess } from '@/screens/design-tokens/utils'

/** The Collections screen, fed from the plugin controller. */
export function CollectionsRoute() {
  const app = usePlugin()
  const { config, sync, tokens, collections, designTokens, actions } = app
  if (designTokens.enabled) {
    return (
      <DesignTokensScreen
        key={`collections:${designTokens.focus?.collectionId ?? ''}:${designTokens.focus?.name ?? ''}`}
        tab="collections"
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
    <CollectionsScreen
      collections={collections.collections}
      selectedCollectionId={collections.selectedId}
      detail={collections.detail}
      isAuthenticated={app.isAuthenticated}
      isLoading={collections.isLoading}
      error={collections.error}
      onSignIn={actions.signIn}
      onRefresh={collections.refresh}
      onSelectCollection={collections.select}
    />
  )
}
