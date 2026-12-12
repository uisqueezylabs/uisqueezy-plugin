/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ReactNode } from 'react'
import { Logo } from '@/components/icons'
import { useI18n } from '@/i18n'
import { Badge, Segmented } from '@/ui'

export type DevTab = 'inspect' | 'variables' | 'settings'

interface IDevModeShellProps {
  tab: DevTab
  onTabChange: (tab: DevTab) => void
  /** The open tab's screen (the Dev Mode route). */
  children: ReactNode
}

/**
 * Figma Dev Mode: the Inspect panel is narrow and resizable, so tabs sit on top instead of the
 * sidebar, and nothing writes (no pull, sync or editing).
 */
export function DevModeShell({ tab, onTabChange, children }: IDevModeShellProps) {
  const { t } = useI18n()
  return (
    <div
      className="flex h-screen flex-col"
      style={{
        fontFamily: 'var(--font)',
        background: 'var(--bg)',
        color: 'var(--ink)',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-border px-3 py-2">
        <Logo size={20} />
        <Segmented<DevTab>
          aria-label={t('devMode.badge')}
          value={tab}
          onChange={onTabChange}
          items={[
            { value: 'inspect', label: t('devMode.tabs.inspect') },
            { value: 'variables', label: t('devMode.tabs.tokens') },
            { value: 'settings', label: t('devMode.tabs.settings') },
          ]}
        />
        <span className="flex-1" />
        <Badge variant="outline">{t('devMode.badge')}</Badge>
      </header>
      <main className="min-h-0 flex-1 overflow-auto">{children}</main>
    </div>
  )
}
