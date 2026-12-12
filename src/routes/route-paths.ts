/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { Screen } from '@/types'

/**
 * The plugin's routes. The UI runs in Figma's iframe, which has no address bar, so the router keeps
 * its history in memory; these paths only name the screens.
 */
export class RoutePaths {
  static readonly HOME = '/'
  static readonly VARIABLES = '/variables'
  static readonly COLLECTIONS = '/collections'
  static readonly EXPORT = '/export'
  static readonly SETTINGS = '/settings'
  static readonly INSPECT = '/inspect'

  private static readonly BY_SCREEN: Record<Screen, string> = {
    home: RoutePaths.HOME,
    variables: RoutePaths.VARIABLES,
    collections: RoutePaths.COLLECTIONS,
    export: RoutePaths.EXPORT,
    settings: RoutePaths.SETTINGS,
    inspect: RoutePaths.INSPECT,
  }

  /** The path of a screen. */
  static of(screen: Screen): string {
    return RoutePaths.BY_SCREEN[screen]
  }

  /** The screen a path shows; Home for a path no screen owns. */
  static screenOf(pathname: string): Screen {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
    const entry = Object.entries(RoutePaths.BY_SCREEN).find(([, screenPath]) => screenPath === path)
    return (entry?.[0] as Screen | undefined) ?? 'home'
  }
}
