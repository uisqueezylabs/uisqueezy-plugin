/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Navigate, Outlet, useLocation } from 'react-router'
import { SyncProgressOverlay } from '@/components/sync-progress'
import { PluginContext, usePluginController } from '@/hooks'
import { AppHeader } from '@/layouts/app-header'
import { AppShell } from '@/layouts/app-shell'
import { AppSidebar } from '@/layouts/app-sidebar'
import { DevModeShell, type DevTab } from '@/layouts/dev-mode-shell'
import { LinkFileBand } from '@/layouts/link-file-band'
import { RoutePaths } from './route-paths'

/**
 * The root route: runs the plugin controller once, provides it to the screen routes and lays out
 * the shell around the active one (`<Outlet />`). Dev Mode has its own narrow shell and its own
 * routes under `/dev`; a path of the other editor is sent to that editor's first page.
 */
export function RootLayout() {
  const app = usePluginController()
  const { pathname } = useLocation()
  const devPath = RoutePaths.isDev(pathname)

  if (app.editor === 'dev') {
    if (!devPath) return <Navigate to={RoutePaths.DEV_INSPECT} replace />
    return (
      <PluginContext.Provider value={app}>
        <DevModeShell tab={app.screen as DevTab} onTabChange={app.navigate}>
          <Outlet />
        </DevModeShell>
      </PluginContext.Provider>
    )
  }
  if (devPath) return <Navigate to={RoutePaths.HOME} replace />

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
