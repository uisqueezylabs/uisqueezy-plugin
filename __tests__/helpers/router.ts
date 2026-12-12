/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { createElement, type ReactNode } from 'react'
import { MemoryRouter } from 'react-router'

/** `renderHook` wrapper for hooks that read the router (the plugin keeps its history in memory). */
export function withRouter(initialPath = '/') {
  return ({ children }: { children: ReactNode }) =>
    createElement(MemoryRouter, { initialEntries: [initialPath] }, children)
}
