/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { EditorKind, IDesignTokenFocus, Screen } from '@/types'

/**
 * The plugin's routes. The UI runs in Figma's iframe, which has no address bar, so the router keeps
 * its history in memory; these paths only name the screens.
 */
export class RoutePaths {
  static readonly HOME = '/'
  static readonly VARIABLES = '/variables'
  static readonly COLLECTIONS = '/collections'
  static readonly EXPORT = '/export'
  /** The rendered file of the export: a page under Export, so the sidebar keeps Export active. */
  static readonly EXPORT_RESULT = '/export/result'
  static readonly SETTINGS = '/settings'

  /** Figma Dev Mode: its own tabs under `/dev` (DevModeShell), read only. */
  static readonly DEV = '/dev'
  static readonly DEV_INSPECT = '/dev/inspect'
  static readonly DEV_TOKENS = '/dev/tokens'
  static readonly DEV_SETTINGS = '/dev/settings'

  private static readonly BY_SCREEN: Record<Screen, string> = {
    home: RoutePaths.HOME,
    variables: RoutePaths.VARIABLES,
    collections: RoutePaths.COLLECTIONS,
    export: RoutePaths.EXPORT,
    settings: RoutePaths.SETTINGS,
    inspect: RoutePaths.DEV_INSPECT,
  }

  /** Dev Mode has three tabs; any other screen opens Inspect. */
  private static readonly DEV_BY_SCREEN: Partial<Record<Screen, string>> = {
    inspect: RoutePaths.DEV_INSPECT,
    variables: RoutePaths.DEV_TOKENS,
    settings: RoutePaths.DEV_SETTINGS,
  }

  /** The path of a screen; in Dev Mode (`dev`), the path of its Dev Mode tab. */
  static of(screen: Screen, editor: EditorKind = 'figma'): string {
    if (editor === 'dev') return RoutePaths.DEV_BY_SCREEN[screen] ?? RoutePaths.DEV_INSPECT
    return RoutePaths.BY_SCREEN[screen]
  }

  /** The screen a path belongs to (its first segment, or the Dev Mode tab); Home for a path no screen owns. */
  static screenOf(pathname: string): Screen {
    const path = pathname.split('?')[0] ?? ''
    if (RoutePaths.isDev(path)) {
      const tab = Object.entries(RoutePaths.DEV_BY_SCREEN).find(([, devPath]) => path.startsWith(devPath))
      return (tab?.[0] as Screen | undefined) ?? 'inspect'
    }
    const first = `/${path.split('/').find(Boolean) ?? ''}`
    const entry = Object.entries(RoutePaths.BY_SCREEN).find(([, screenPath]) => screenPath === first)
    return (entry?.[0] as Screen | undefined) ?? 'home'
  }

  /** Whether a path is one of Dev Mode's tabs. */
  static isDev(pathname: string): boolean {
    return pathname === RoutePaths.DEV || pathname.startsWith(`${RoutePaths.DEV}/`)
  }

  /** Collections opened on one token: `/collections?collection=<id>&token=<name>`. */
  static tokenFocus(focus: IDesignTokenFocus): string {
    const query = new URLSearchParams({ collection: focus.collectionId, token: focus.name })
    return `${RoutePaths.COLLECTIONS}?${query.toString()}`
  }

  /** The token a Collections path is focused on, from its search string; null without one. */
  static focusOf(search: string): IDesignTokenFocus | null {
    const query = new URLSearchParams(search)
    const collectionId = query.get('collection')
    const name = query.get('token')
    return collectionId && name ? { collectionId, name } : null
  }
}
