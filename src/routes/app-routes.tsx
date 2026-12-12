/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Navigate, type RouteObject } from 'react-router'
import { RootLayout } from './root-layout'
import { RoutePaths } from './route-paths'
import { CollectionsRoute } from './screens/collections-route'
import { DevInspectRoute } from './screens/dev-inspect-route'
import { DevSettingsRoute } from './screens/dev-settings-route'
import { DevTokensRoute } from './screens/dev-tokens-route'
import { ExportRoute } from './screens/export-route'
import { HomeRoute } from './screens/home-route'
import { SettingsRoute } from './screens/settings-route'
import { VariablesRoute } from './screens/variables-route'

/** Every screen of the plugin (Dev Mode's tabs under `/dev`), under the root route that holds the controller and the shell. */
export const APP_ROUTES: RouteObject[] = [
  {
    path: RoutePaths.HOME,
    element: <RootLayout />,
    children: [
      { index: true, element: <HomeRoute /> },
      { path: RoutePaths.VARIABLES, element: <VariablesRoute /> },
      { path: RoutePaths.COLLECTIONS, element: <CollectionsRoute /> },
      {
        path: RoutePaths.EXPORT,
        children: [
          { index: true, element: <ExportRoute stage="configure" /> },
          { path: RoutePaths.EXPORT_RESULT, element: <ExportRoute stage="result" /> },
        ],
      },
      { path: RoutePaths.SETTINGS, element: <SettingsRoute /> },
      {
        path: RoutePaths.DEV,
        children: [
          { index: true, element: <Navigate to={RoutePaths.DEV_INSPECT} replace /> },
          { path: RoutePaths.DEV_INSPECT, element: <DevInspectRoute /> },
          { path: RoutePaths.DEV_TOKENS, element: <DevTokensRoute /> },
          { path: RoutePaths.DEV_SETTINGS, element: <DevSettingsRoute /> },
        ],
      },
      { path: '*', element: <HomeRoute /> },
    ],
  },
]
