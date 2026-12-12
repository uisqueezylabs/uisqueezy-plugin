/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Outlet } from 'react-router'
import { SyncProgressOverlay } from '@/components/sync-progress'
import { PluginContext, usePluginController } from '@/hooks'
import { AppHeader } from '@/layouts/app-header'
import { AppShell } from '@/layouts/app-shell'
import { AppSidebar } from '@/layouts/app-sidebar'
import { DevModeShell } from '@/layouts/dev-mode-shell'
import { LinkFileBand } from '@/layouts/link-file-band'

/**
 * The root route: runs the plugin controller once, provides it to the screen routes and lays out
 * the shell around the active one (`<Outlet />`). Dev Mode has its own narrow shell.
 */
export function RootLayout() {
  const app = usePluginController()

  if (app.editor === 'dev') {
    return (
      <PluginContext.Provider value={app}>
        <DevModeShell app={app} />
      </PluginContext.Provider>
    )
  }

  return (
    <PluginContext.Provider value={app}>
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
        overlay={
          app.sync.progress && (app.sync.status === 'pulling' || app.sync.status === 'syncing') ? (
            <SyncProgressOverlay
              kind={app.sync.status === 'pulling' ? 'pull' : 'sync'}
              message={app.sync.progress.message}
              stage={app.sync.progress.stage}
            />
          ) : null
        }
        header={<AppHeader screen={app.screen} projectName={app.config.projectName} />}
        band={
          app.isAuthenticated &&
          app.designTokens.source === 'figma' &&
          app.screen !== 'home' &&
          app.screen !== 'settings' ? (
            <LinkFileBand onLink={() => app.navigate('settings')} />
          ) : null
        }
      >
        <Outlet />
      </AppShell>
    </PluginContext.Provider>
  )
}
