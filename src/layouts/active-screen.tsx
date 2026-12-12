/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { PluginController } from '@/hooks'
import { CollectionsScreen } from '@/screens/collections/collections-screen'
import { DesignTokensScreen } from '@/screens/design-tokens/design-tokens-screen'
import { tokenEditAccess } from '@/screens/design-tokens/utils'
import { ExportScreen } from '@/screens/export/export-screen'
import { HomeScreen } from '@/screens/home/home-screen'
import { SettingsScreen } from '@/screens/settings/settings-screen'
import { VariablesScreen } from '@/screens/variables/variables-screen'

interface IActiveScreenProps {
  app: PluginController
}

export function ActiveScreen({ app }: IActiveScreenProps) {
  const { config, sync, auth, tokens, collections, designTokens, exports, actions } = app

  if (designTokens.enabled && (app.screen === 'variables' || app.screen === 'collections')) {
    return (
      <DesignTokensScreen
        key={`${app.screen}:${designTokens.focus?.collectionId ?? ''}:${designTokens.focus?.name ?? ''}`}
        tab={app.screen === 'variables' ? 'all' : 'collections'}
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

  switch (app.screen) {
    case 'export':
      return (
        <ExportScreen
          projectName={config.projectName}
          projectId={
            app.isAuthenticated && designTokens.source !== 'figma' && config.projectId ? config.projectId : null
          }
          signedIn={app.isAuthenticated}
          canExport={app.isAuthenticated || designTokens.source === 'figma'}
          fromFigma={designTokens.source === 'figma'}
          axes={exports.axes}
          options={exports.options}
          result={exports.result}
          status={exports.status}
          error={exports.error}
          stale={exports.stale}
          stage={exports.stage}
          bundleFormats={exports.bundleFormats}
          collections={
            designTokens.enabled
              ? (designTokens.view?.collections.map((collection) => ({ id: collection.id, name: collection.name })) ??
                [])
              : null
          }
          health={designTokens.enabled ? designTokens.health : null}
          onShowToken={(issue) => {
            if (issue.collectionId) designTokens.showToken({ collectionId: issue.collectionId, name: issue.name })
          }}
          bundleStatus={exports.bundleStatus}
          bundleError={exports.bundleError}
          onDownloadBundle={exports.downloadBundle}
          onSignIn={actions.signIn}
          onOpen={exports.open}
          onChange={exports.update}
          onGenerate={exports.generate}
          onBack={exports.back}
          onRetry={exports.retry}
        />
      )
    case 'home':
      return (
        <HomeScreen
          config={config}
          source={designTokens.source}
          fileView={designTokens.source === 'figma' ? designTokens.view : null}
          health={designTokens.health}
          status={sync.status}
          errorMessage={sync.errorMessage}
          lastSynced={sync.lastSynced}
          tokenCount={designTokens.enabled ? designTokens.count : tokens.tokenCount}
          collectionsCount={
            designTokens.enabled
              ? designTokens.view?.collections.length || null
              : collections.collections.length || null
          }
          onSync={actions.syncToFigma}
          onPull={actions.pullFromFigma}
          onGoVariables={() => app.navigate('variables')}
          onGoCollections={() => app.navigate('collections')}
          onGoExport={() => app.navigate('export')}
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
          syncDiff={app.syncDiff.enabled ? app.syncDiff : null}
          onCreateProject={actions.createProject}
          projectCreation={app.projectCreation}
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
          onRenewFileIdentity={designTokens.source === 'uisqueezy' ? designTokens.renewFileIdentity : undefined}
        />
      )
  }
}
