/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Logo } from '@/components/icons'
import type { PluginController } from '@/hooks'
import { useI18n } from '@/i18n'
import { DevInspectScreen } from '@/screens/dev-mode/dev-inspect-screen'
import { DevSettingsScreen } from '@/screens/dev-mode/dev-settings-screen'
import { DevTokensScreen } from '@/screens/dev-mode/dev-tokens-screen'
import { Badge, Segmented } from '@/ui'

type DevTab = 'inspect' | 'variables' | 'settings'

interface IDevModeShellProps {
  app: PluginController
}

/**
 * Figma Dev Mode: the Inspect panel is narrow and resizable, so tabs sit on top instead of the
 * sidebar, and nothing writes (no pull, sync or editing).
 */
export function DevModeShell({ app }: IDevModeShellProps) {
  const { t } = useI18n()
  const tab: DevTab = app.screen === 'variables' || app.screen === 'settings' ? app.screen : 'inspect'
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
          onChange={app.navigate}
          items={[
            { value: 'inspect', label: t('devMode.tabs.inspect') },
            { value: 'variables', label: t('devMode.tabs.tokens') },
            { value: 'settings', label: t('devMode.tabs.settings') },
          ]}
        />
        <span className="flex-1" />
        <Badge variant="outline">{t('devMode.badge')}</Badge>
      </header>
      <main className="min-h-0 flex-1 overflow-auto">
        {tab === 'inspect' && (
          <DevInspectScreen
            selection={app.devMode.selection}
            copiedValue={app.tokens.copiedValue}
            onCopy={app.tokens.copy}
          />
        )}
        {tab === 'variables' && (
          <DevTokensScreen
            view={app.designTokens.view}
            status={app.designTokens.status}
            error={app.designTokens.error}
            names={app.devMode.names}
            copiedValue={app.tokens.copiedValue}
            onCopy={app.tokens.copy}
            onRetry={app.designTokens.refresh}
          />
        )}
        {tab === 'settings' && <DevSettingsScreen />}
      </main>
    </div>
  )
}
