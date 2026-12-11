/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type React from 'react'
import { HomeFooter } from '@/components/home-footer'
import { PluginResizeHandle } from '@/components/plugin-resize-handle'

interface IAppShellProps {
  sidebar: React.ReactNode
  header: React.ReactNode
  children: React.ReactNode
  /** Covers the whole plugin, sidebar included, while it is set (pull and sync progress). */
  overlay?: React.ReactNode
}

export function AppShell({ sidebar, header, children, overlay }: IAppShellProps) {
  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        height: '100vh',
        minWidth: 720,
        minHeight: 520,
        fontFamily: 'var(--font)',
        background: 'var(--bg)',
        color: 'var(--ink)',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      {sidebar}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {header}
        <div style={{ flex: 1, overflow: 'hidden' }}>{children}</div>
        <HomeFooter />
      </div>
      <PluginResizeHandle corner="left" />
      <PluginResizeHandle corner="right" />
      {overlay}
    </div>
  )
}
