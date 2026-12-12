/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { usePlugin } from '@/hooks'
import { HomeScreen } from '@/screens/home/home-screen'

/** The Home screen, fed from the plugin controller. */
export function HomeRoute() {
  const app = usePlugin()
  const { config, sync, auth, tokens, collections, designTokens, actions } = app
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
        designTokens.enabled ? designTokens.view?.collections.length || null : collections.collections.length || null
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
}
