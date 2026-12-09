/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { PluginController } from '@/hooks'
import { CollectionsScreen } from '@/screens/collections/collections-screen'
import { HomeScreen } from '@/screens/home/home-screen'
import { SettingsScreen } from '@/screens/settings/settings-screen'
import { VariablesScreen } from '@/screens/variables/variables-screen'

interface IActiveScreenProps {
  app: PluginController
}

export function ActiveScreen({ app }: IActiveScreenProps) {
  const { config, sync, auth, tokens, collections, actions } = app

  switch (app.screen) {
    case 'home':
      return (
        <HomeScreen
          config={config}
          status={sync.status}
          errorMessage={sync.errorMessage}
          lastSynced={sync.lastSynced}
          tokenCount={tokens.tokenCount}
          collectionsCount={collections.collections.length || null}
          onSync={actions.syncToFigma}
          onPull={actions.pullFromFigma}
          onGoVariables={() => app.navigate('variables')}
          onGoSettings={() => app.navigate('settings')}
          onSignIn={actions.signIn}
          authMessage={auth.authMessage}
          pullReport={sync.pullReport}
          onDismissPullReport={sync.dismissPullReport}
          signInNotice={auth.signInNotice}
          pushSummary={sync.pushSummary}
          pushReview={sync.pushReview}
          onApplyPush={actions.applyPush}
          onCancelPush={actions.cancelPush}
        />
      )
    case 'variables':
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
    case 'collections':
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
    case 'settings':
      return (
        <SettingsScreen
          config={config}
          onSave={actions.saveConfig}
          onSaveAndSync={actions.saveConfigAndSync}
          onSelectProject={actions.switchProject}
          onSelectOrganization={actions.switchOrganization}
          onRemoveProject={actions.forgetProject}
          onSignIn={actions.signIn}
          onLogout={actions.signOut}
          authMessage={auth.authMessage}
          authError={!config.session && sync.status === 'error' ? sync.errorMessage : null}
          signInNotice={auth.signInNotice}
        />
      )
  }
}
