// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import { usePluginController } from '@/app/hooks/usePluginController'
import { AppShell } from '@/app/layouts/app-shell'
import { AppSidebar } from '@/app/layouts/app-sidebar'
import { AppHeader } from '@/app/layouts/app-header'
import { ActiveScreen } from '@/app/layouts/active-screen'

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
