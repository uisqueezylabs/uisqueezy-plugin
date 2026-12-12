/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { MemoryRouter, useRoutes } from 'react-router'
import { APP_ROUTES } from './app-routes'
import { RoutePaths } from './route-paths'

/**
 * The plugin's router. Figma's iframe has no address bar or usable history, so the history is kept
 * in memory and every session starts on Home. Declarative mode (`MemoryRouter` + `useRoutes`): the
 * screens get their data from the sandbox through the controller, not from route loaders, and it
 * keeps the bundle about 55 KB smaller than a data router.
 */
interface IAppRouterProps {
  /** Where the history starts; Home unless a test opens another page. */
  initialPath?: string
}

export function AppRouter({ initialPath = RoutePaths.HOME }: IAppRouterProps) {
  return (
    <MemoryRouter initialEntries={[initialPath]}>
      <AppRoutes />
    </MemoryRouter>
  )
}

function AppRoutes() {
  return useRoutes(APP_ROUTES)
}
