/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { SyncProgressOverlay } from '@/components/sync-progress'
import { usePluginController } from '@/hooks'
import { ActiveScreen } from '@/layouts/active-screen'
import { AppHeader } from '@/layouts/app-header'
import { AppShell } from '@/layouts/app-shell'
import { AppSidebar } from '@/layouts/app-sidebar'

export default function App() {
  const app = usePluginController()

  return (
    <AppShell
      sidebar={
        <AppSidebar
          screen={app.screen}
          tokenCount={app.designTokens.enabled ? app.designTokens.count : app.tokens.tokenCount}
          collectionsCount={
            app.designTokens.enabled
              ? (app.designTokens.view?.collections.length ?? 0)
              : app.collections.collections.length
          }
          onNavigate={app.navigate}
        />
      }
      header={
        <AppHeader
          screen={app.screen}
          projectName={app.config.projectName}
          tokenCount={app.designTokens.enabled ? app.designTokens.count : app.tokens.tokenCount}
        />
      }
    >
      <div style={{ position: 'relative', height: '100%' }}>
        <ActiveScreen app={app} />
        {app.sync.progress && (app.sync.status === 'pulling' || app.sync.status === 'syncing') && (
          <SyncProgressOverlay
            kind={app.sync.status === 'pulling' ? 'pull' : 'sync'}
            message={app.sync.progress.message}
            stage={app.sync.progress.stage}
            startedAt={app.sync.progress.startedAt}
          />
        )}
      </div>
    </AppShell>
  )
}
