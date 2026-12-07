/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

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
          tokenCount={app.tokens.tokenCount}
          collectionsCount={app.collections.collections.length}
          onNavigate={app.navigate}
        />
      }
      header={<AppHeader screen={app.screen} projectName={app.config.projectName} tokenCount={app.tokens.tokenCount} />}
    >
      <ActiveScreen app={app} />
    </AppShell>
  )
}
