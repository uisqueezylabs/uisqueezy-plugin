/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { RouteObject } from 'react-router'
import { RootLayout } from './root-layout'
import { RoutePaths } from './route-paths'
import { CollectionsRoute } from './screens/collections-route'
import { ExportRoute } from './screens/export-route'
import { HomeRoute } from './screens/home-route'
import { SettingsRoute } from './screens/settings-route'
import { VariablesRoute } from './screens/variables-route'

/** Every screen of the plugin, under the root route that holds the controller and the shell. */
export const APP_ROUTES: RouteObject[] = [
  {
    path: RoutePaths.HOME,
    element: <RootLayout />,
    children: [
      { index: true, element: <HomeRoute /> },
      { path: RoutePaths.VARIABLES, element: <VariablesRoute /> },
      { path: RoutePaths.COLLECTIONS, element: <CollectionsRoute /> },
      { path: RoutePaths.EXPORT, element: <ExportRoute /> },
      { path: RoutePaths.SETTINGS, element: <SettingsRoute /> },
      // Dev Mode draws its own tabs (DevModeShell); the route only names the screen
      { path: RoutePaths.INSPECT, element: null },
      { path: '*', element: <HomeRoute /> },
    ],
  },
]
