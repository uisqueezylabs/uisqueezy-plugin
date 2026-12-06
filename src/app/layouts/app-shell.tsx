// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import { HomeFooter } from '@/app/components/home-footer'
import { PluginResizeHandle } from '@/app/components/plugin-resize-handle'

interface IAppShellProps {
  sidebar: React.ReactNode
  header: React.ReactNode
  children: React.ReactNode
}

export function AppShell({ sidebar, header, children }: IAppShellProps) {
  return (
    <div style={{ position: 'relative', display: 'flex', height: '100vh', minWidth: 720, minHeight: 520, fontFamily: 'var(--font)', background: 'var(--bg)', color: 'var(--ink)', WebkitFontSmoothing: 'antialiased' }}>
      {sidebar}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {header}
        <div style={{ flex: 1, overflow: 'hidden' }}>
          {children}
        </div>
        <HomeFooter />
      </div>
      <PluginResizeHandle corner="left" />
      <PluginResizeHandle corner="right" />
    </div>
  )
}
